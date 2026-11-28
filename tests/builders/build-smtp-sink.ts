import { createServer, type AddressInfo, type Socket } from "node:net";

/**
 * A tiny SMTP server that accepts every message and keeps it. Enough of the protocol for a real
 * nodemailer transport to talk to, so the SMTP repository is tested over an actual connection.
 */
export async function buildSmtpSink() {
  const received: string[] = [];

  function handle(socket: Socket) {
    let body = "";
    let readingBody = false;
    socket.write("220 sink ready\r\n");
    socket.on("data", (chunk) => {
      const text = chunk.toString();
      if (readingBody) {
        body += text;
        if (body.endsWith("\r\n.\r\n")) {
          readingBody = false;
          received.push(body);
          body = "";
          socket.write("250 queued\r\n");
        }
        return;
      }
      for (const line of text.split("\r\n").filter(Boolean)) {
        const command = line.slice(0, 4).toUpperCase();
        if (command === "DATA") {
          readingBody = true;
          socket.write("354 go ahead\r\n");
        } else if (command === "QUIT") {
          socket.write("221 bye\r\n");
          socket.end();
        } else {
          socket.write("250 ok\r\n");
        }
      }
    });
  }

  const server = createServer(handle);
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address() as AddressInfo;
  return {
    port,
    received,
    close: () => new Promise<void>((resolve) => server.close(() => resolve())),
  };
}
