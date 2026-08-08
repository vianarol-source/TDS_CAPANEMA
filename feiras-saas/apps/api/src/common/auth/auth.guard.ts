import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { Request } from "express";
import { Role } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { SupabaseJwtService } from "./supabase-jwt.service";
import { IS_PUBLIC_KEY } from "./public.decorator";

/**
 * Autentica a requisição via Bearer JWT do Supabase e resolve o
 * UserProfile correspondente. Visitantes são auto-provisionados no
 * primeiro login (self-service); os demais papéis exigem convite prévio
 * (UserProfile já criado pelo admin/organizador/expositor). Rotas
 * marcadas com @Public() (ex.: webhooks do Hi.Events) pulam esta checagem.
 */
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly jwtService: SupabaseJwtService,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const request = context.switchToHttp().getRequest<Request>();
    const token = this.extractToken(request);
    if (!token) {
      throw new UnauthorizedException("Token ausente");
    }

    const claims = await this.jwtService.verify(token);
    const email = claims.email ?? "";

    let profile = await this.prisma.userProfile.findUnique({
      where: { supabaseUserId: claims.sub },
    });

    if (!profile) {
      profile = await this.prisma.userProfile.create({
        data: {
          supabaseUserId: claims.sub,
          email,
          role: Role.visitor,
        },
      });
    }

    request.user = {
      userProfileId: profile.id,
      supabaseUserId: profile.supabaseUserId,
      email: profile.email,
      role: profile.role,
      organizationId: profile.organizationId,
    };

    return true;
  }

  private extractToken(request: Request): string | null {
    const header = request.headers.authorization;
    if (!header?.startsWith("Bearer ")) return null;
    return header.slice("Bearer ".length);
  }
}
