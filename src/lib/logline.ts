/**
 * Colour a line of the demo server's log the way a terminal theme would:
 * the time dim, the method blue, the status by class, the latency dim.
 * Used at build time for the first lines and in the browser for the rest.
 */
export type Part = { text: string; tone?: "dim" | "blue" | "green" | "yellow" | "red" };

const REQUEST = /^(\d\d:\d\d:\d\d) (GET|POST|PUT|PATCH|DELETE) (\S+) (\d{3}) (\S+)$/;
const EVENT = /^(\d\d:\d\d:\d\d) (.*)$/;

export function logParts(line: string): Part[] {
  const req = REQUEST.exec(line);
  if (req) {
    const [, time, method, path, status, took] = req;
    const tone = status![0] === "2" ? "green" : status![0] === "4" ? "yellow" : "red";
    return [
      { text: time!, tone: "dim" },
      { text: " " },
      { text: method!, tone: "blue" },
      { text: ` ${path} ` },
      { text: status!, tone },
      { text: " " },
      { text: took!, tone: "dim" },
    ];
  }
  const event = EVENT.exec(line);
  if (event) return [{ text: event[1]!, tone: "dim" }, { text: ` ${event[2]}` }];
  return [{ text: line }];
}
