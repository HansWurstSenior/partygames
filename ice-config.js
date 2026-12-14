/* Optional TURN/STUN servers for online games (Kniffeln, Backgammon, Schach, Pokern, Schwimmen).
 *
 * Why: when both devices sit behind mobile-network (CGNAT) or strict home NATs, WebRTC cannot connect directly and
 * needs a TURN relay. The free PeerJS TURN servers were discontinued in December 2023.
 *
 * How: create an account with a TURN provider (for example Cloudflare Realtime TURN, Metered or your own coturn),
 * then replace the empty list below with the servers the provider gives you. Example format:
 *
 * window.PARTYGAMES_ICE_SERVERS = [
 *   { urls: ['turn:turn.example.com:3478?transport=udp', 'turn:turn.example.com:3478?transport=tcp', 'turns:turn.example.com:443?transport=tcp'],
 *     username: 'USERNAME', credential: 'PASSWORD' }
 * ];
 *
 * The built-in STUN servers stay active. Keep credentials in mind: this file is public on GitHub Pages, so use a plan
 * with usage limits or short-lived credentials.
 */
window.PARTYGAMES_ICE_SERVERS = [];
