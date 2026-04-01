import express, { Application } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import swaggerUi from 'swagger-ui-express';
import routes from './routes';
import { swaggerSpec } from './config/swagger';
import { errorMiddleware, notFoundMiddleware } from './middlewares/error.middleware';

dotenv.config();

const createApp = (): Application => {
  const app = express();

  // ─── Middlewares ──────────────────────────────────────────────
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // ─── Health check ─────────────────────────────────────────────
  app.get('/health', (_req, res) => {
    res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // ─── Swagger UI ───────────────────────────────────────────────
  app.use(
    '/api-docs',
    swaggerUi.serve,
    swaggerUi.setup(swaggerSpec, {
      customSiteTitle: 'Products API – Swagger UI',
      customCss: `
        /* Dark topbar */
        .topbar { background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%); }
        .topbar-wrapper img { display: none; }
        .topbar-wrapper::after {
          content: '🚀  Products CRUD API';
          color: #e2e8f0;
          font-size: 1.4rem;
          font-weight: 700;
          letter-spacing: 0.5px;
          padding-left: 1.2rem;
        }
        /* Auto-show Try it out */
        .try-out { display: flex; }
        .btn.try-out__btn { background: #4f46e5; color: white; border-radius: 6px; }
        .btn.execute { background: #059669; border-radius: 6px; }
        /* Response highlight */
        .highlight-code .microlight { font-size: 13px; }
        /* Info section */
        .info .title { color: #1e293b; }
        .info a { color: #4f46e5; }
      `,
      swaggerOptions: {
        // ✅ Bật "Try it out" tự động cho tất cả endpoints
        tryItOutEnabled: true,
        // Mở rộng danh sách endpoints nhưng không mở body details
        docExpansion: 'list',
        // Hiển thị thời gian response
        displayRequestDuration: true,
        // Lưu giá trị filter
        filter: true,
        // Hiển thị operation ID
        displayOperationId: false,
        // Mặc định request content type
        defaultModelsExpandDepth: 1,
        defaultModelExpandDepth: 1,
        // Giữ thông tin authorization
        persistAuthorization: true,
        // Validate request trước khi gửi
        validatorUrl: null,
      },
    }),
  );

  // Expose raw OpenAPI spec (dùng để import vào Postman / Insomnia)
  app.get('/api-docs.json', (_req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.send(swaggerSpec);
  });

  // ─── API Routes ───────────────────────────────────────────────
  app.use('/api', routes);

  // ─── 404 & Error handlers ─────────────────────────────────────
  app.use(notFoundMiddleware);
  app.use(errorMiddleware);

  return app;
};

export default createApp;
