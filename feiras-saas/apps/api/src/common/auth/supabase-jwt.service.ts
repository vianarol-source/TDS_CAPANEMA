import { Injectable, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { createRemoteJWKSet, JWTPayload, jwtVerify } from "jose";

export interface SupabaseJwtClaims extends JWTPayload {
  sub: string;
  email?: string;
}

/**
 * Verifica o JWT emitido pelo Supabase Auth contra o JWKS do projeto.
 * Usado por todos os produtos próprios (Admin, Organizador, Expositor,
 * App do Visitante) — o Hi.Events tem seu próprio login, ver docs/01 §3.
 */
@Injectable()
export class SupabaseJwtService {
  private readonly jwks: ReturnType<typeof createRemoteJWKSet> | null;

  constructor(private readonly config: ConfigService) {
    const jwksUrl = this.config.get<string>("SUPABASE_JWKS_URL");
    this.jwks = jwksUrl ? createRemoteJWKSet(new URL(jwksUrl)) : null;
  }

  async verify(token: string): Promise<SupabaseJwtClaims> {
    if (!this.jwks) {
      throw new UnauthorizedException("SUPABASE_JWKS_URL não configurado");
    }
    try {
      const { payload } = await jwtVerify(token, this.jwks);
      return payload as SupabaseJwtClaims;
    } catch {
      throw new UnauthorizedException("Token inválido ou expirado");
    }
  }
}
