import { BadRequestException, Body, Controller, Headers, Logger, Post } from "@nestjs/common";
import { ApiExcludeController } from "@nestjs/swagger";
import { createHmac, timingSafeEqual } from "node:crypto";
import { ConfigService } from "@nestjs/config";
import { Public } from "../../common/auth/public.decorator";
import { PrismaService } from "../../common/prisma/prisma.service";

interface HiEventsWebhookPayload {
  type: "order.completed" | "order.refunded" | "attendee.checked_in" | "event.updated";
  data: {
    attendee_id?: string;
    email?: string;
    event_id?: string;
  };
}

/**
 * Recebe eventos assíncronos do Hi.Events (compra concluída, check-in,
 * etc.) — ver docs/04-fluxos.md §1 e docs/05-api.md. Endpoint público
 * (não usa o AuthGuard de usuário), protegido por assinatura HMAC própria
 * do webhook.
 */
@ApiExcludeController()
@Controller("webhooks/hi-events")
export class HiEventsWebhookController {
  private readonly logger = new Logger(HiEventsWebhookController.name);

  constructor(
    private readonly config: ConfigService,
    private readonly prisma: PrismaService,
  ) {}

  @Public()
  @Post()
  async handle(
    @Headers("x-hievents-signature") signature: string | undefined,
    @Body() payload: HiEventsWebhookPayload,
  ) {
    this.verifySignature(signature, payload);

    switch (payload.type) {
      case "order.completed":
        await this.linkAttendeeIdentity(payload.data);
        break;
      case "attendee.checked_in":
        this.logger.log(`Attendee ${payload.data.attendee_id} fez check-in`);
        break;
      default:
        this.logger.debug(`Webhook ${payload.type} recebido sem handler dedicado`);
    }

    return { received: true };
  }

  private verifySignature(signature: string | undefined, payload: unknown) {
    const secret = this.config.get<string>("HI_EVENTS_WEBHOOK_SECRET");
    if (!secret) return; // dev sem segredo configurado
    if (!signature) throw new BadRequestException("Assinatura ausente");

    const expected = createHmac("sha256", secret).update(JSON.stringify(payload)).digest("hex");
    const expectedBuf = Buffer.from(expected);
    const signatureBuf = Buffer.from(signature);
    const valid =
      expectedBuf.length === signatureBuf.length && timingSafeEqual(expectedBuf, signatureBuf);
    if (!valid) throw new BadRequestException("Assinatura inválida");
  }

  /** Cria/atualiza o identity_link por e-mail — ver docs/04-fluxos.md §1. */
  private async linkAttendeeIdentity(data: HiEventsWebhookPayload["data"]) {
    if (!data.email || !data.attendee_id) return;

    const profile = await this.prisma.userProfile.findFirst({ where: { email: data.email } });
    if (!profile) {
      this.logger.log(`Comprador ${data.email} ainda não tem conta na plataforma — link será resolvido no login`);
      return;
    }

    await this.prisma.identityLink.upsert({
      where: { userProfileId: profile.id },
      create: { userProfileId: profile.id, hiEventsAttendeeId: data.attendee_id },
      update: { hiEventsAttendeeId: data.attendee_id },
    });
  }
}
