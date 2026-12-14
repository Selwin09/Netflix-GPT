export const isLocalDemo = ["localhost", "127.0.0.1", "[::1]"].includes(window.location.hostname);
export const brandName = isLocalDemo ? "Netflix GPT" : "Cinema GPT";
