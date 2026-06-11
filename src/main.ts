import Fastify from 'fastify'
import { EventBus } from '@flownet/event-bus'
import { TelegramBot } from '@flownet/telegram'
import { AiClient } from '@flownet/ai'
import { BcbClient } from '@flownet/bcb'
import { prisma } from '@flownet/database'

const server = Fastify({ logger: true })

async function bootstrap() {
  const redisUrl = process.env.REDIS_URL!
  const eventBus = new EventBus(redisUrl)
  await eventBus.connect()

  const aiClient = new AiClient(process.env.ANTHROPIC_API_KEY!)
  const bcbClient = new BcbClient()
  const bot = new TelegramBot({ token: process.env.TELEGRAM_BOT_TOKEN!, eventBus })

  // Health check
  server.get('/health', async () => ({ status: 'ok' }))

  await server.listen({ port: Number(process.env.PORT ?? 3000), host: '0.0.0.0' })
  bot.launch()

  server.log.info('FlowNet API running')
}

bootstrap().catch((err) => {
  console.error(err)
  process.exit(1)
})
