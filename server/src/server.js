import 'dotenv/config';
import { createApp } from './app.js';

const port = process.env.PORT || 3333;
const app = createApp();

app.listen(port, () => {
  console.log(`L.A Colheitas API rodando na porta ${port}`);
});
