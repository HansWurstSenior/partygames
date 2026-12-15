/* Optional TURN/STUN servers for online games (Kniffeln, Backgammon, Schach, Pokern, Schwimmen).
 *
 * Why: when both devices sit behind mobile-network (CGNAT) or strict home NATs, WebRTC cannot connect directly and
 * needs a TURN relay. The free PeerJS TURN servers were discontinued in December 2023.
 *
 * Option A — Short-lived TURN credentials via your own Cloudflare Worker (recommended for GitHub Pages):
 *   Set window.PARTYGAMES_TURN_ENDPOINT to your Worker URL (e.g. 'https://partygames-turn.<user>.workers.dev').
 *   The app only fetches credentials when an online room is created, joined or scanned, and caches them until shortly
 *   before TTL expiry.
 *
 * window.PARTYGAMES_TURN_ENDPOINT = '';
 * window.PARTYGAMES_TURN_TTL = 3600;
 *
 * Option B — Static TURN/STUN server list:
 *   Replace the empty list below with the servers your provider gives you. Example format:
 *
 * window.PARTYGAMES_ICE_SERVERS = [
 *   { urls: ['turn:turn.example.com:3478?transport=udp', 'turn:turn.example.com:3478?transport=tcp', 'turns:turn.example.com:443?transport=tcp'],
 *     username: 'USERNAME', credential: 'PASSWORD' }
 * ];
 *
 * The built-in STUN servers stay active. Keep credentials in mind: this file is public on GitHub Pages, so use a plan
 * with usage limits or short-lived credentials via Option A.
 */
window.PARTYGAMES_TURN_ENDPOINT = 'https://throbbing-flower-05c9.klaus-plenz.workers.dev';
window.PARTYGAMES_TURN_TTL = 3600;
window.PARTYGAMES_ICE_SERVERS = [];
