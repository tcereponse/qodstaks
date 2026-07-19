import ngrok from 'ngrok';

export async function startTunnel(port: number): Promise<string> {
  const url = await ngrok.connect({
    addr: port,
    authtoken: process.env.NGROK_AUTH_TOKEN,
    proto: 'http'
  });
  console.log(`Ngrok tunnel started: ${url}`);
  return url;
}
