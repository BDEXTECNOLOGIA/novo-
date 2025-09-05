import fs from 'fs';
import { google } from 'googleapis';
import readline from 'readline';

const SCOPES = ['https://www.googleapis.com/auth/calendar'];
const CRED_PATH = './credentials.json';
const TOKEN_PATH = './token.json';

// Autentica com o Google e retorna o client
export async function autenticarGoogle() {
  const credentials = JSON.parse(fs.readFileSync(CRED_PATH));
  const { client_secret, client_id, redirect_uris } = credentials.installed;
  const oAuth2Client = new google.auth.OAuth2(client_id, client_secret, redirect_uris[0]);

  if (fs.existsSync(TOKEN_PATH)) {
    oAuth2Client.setCredentials(JSON.parse(fs.readFileSync(TOKEN_PATH)));
    return oAuth2Client;
  }

  const authUrl = oAuth2Client.generateAuthUrl({ access_type: 'offline', scope: SCOPES });
  console.log('\n🔗 Autorize o acesso ao Google Calendar neste link:');
  console.log(authUrl);
  console.log('\nCole o código de autorização abaixo:');

  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const code = await new Promise(resolve => rl.question('Código: ', c => { rl.close(); resolve(c); }));

  const { tokens } = await oAuth2Client.getToken(code);
  oAuth2Client.setCredentials(tokens);
  fs.writeFileSync(TOKEN_PATH, JSON.stringify(tokens));
  console.log('✅ Token salvo com sucesso!');
  return oAuth2Client;
}

// Cria um evento no Google Calendar
export async function adicionarEventoGoogleCalendar(titulo, dataHoraInicio, dataHoraFim) {
  const auth = await autenticarGoogle();
  const calendar = google.calendar({ version: 'v3', auth });

  await calendar.events.insert({
    calendarId: 'primary',
    requestBody: {
      summary: titulo,
      start: { dateTime: dataHoraInicio, timeZone: 'America/Sao_Paulo' },
      end: { dateTime: dataHoraFim, timeZone: 'America/Sao_Paulo' },
    },
  });

  console.log(`📅 Evento "${titulo}" criado no Google Calendar.`);
}

export default CalendarPlugin;
