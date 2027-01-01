// Lo que el visitante tiene elegido en cada momento y las marcas de su quiniela.
import { lee, guarda } from './liga.js';

export const ui = { toda: lee('toda', false) === true, sede: 'total', evo: 'pos', sel: null, metrica: 'favor', golE: '', golTodos: false, tarE: '', tarTodos: false, plTodos: false, once: '', busca: '', qj: null, da: null, db: null, vj: null };
// Los favoritos, de todas las categorías juntas y en el orden en que se marcaron: «equipo-g3-car», «jugador-rfef-<número de ficha>»
let F = lee('favoritos', []);
export const favoritos = () => F;
export function favorito(k) { F = lee('favoritos', F); F = F.includes(k) ? F.filter(x => x !== k) : [...F, k]; guarda('favoritos', F); return F.includes(k); } // marca o desmarca, y dice cómo queda
export const ganchos = {}; // huecos para añadir apartados desde otro módulo

let M = lee('quiniela', {});
export const marcas = () => M; // { idPartido: '1' | 'X' | '2' }
export function ponMarcas(m) { M = m; guarda('quiniela', M); }
export function marca(id, s) {
  M = { ...M }; if (M[id] === s) delete M[id]; else M[id] = s;
  guarda('quiniela', M); ganchos.guardaMarcas?.(M, id);
}
