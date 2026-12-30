// De qué juega cada uno, por su número de ficha. Aquí solo va lo que ha dicho el dueño de la web; lo que falta lo deduce colocar.js.
// El orden dentro de cada línea es el que llevan en el campo, de izquierda a derecha; los extremos van a los lados de los delanteros.
export const PUESTOS = {
  car: {
    def: [19244, 17937144, 23802762, 9531447, 18926, 23799287],
    med: [22679005, 22332101, 2167484, 22512864, 17938102, 22541248, 23797559],
    ext: [22703177, 9532521, 22678995, 21750194, 9836616],
    del: [22491012, 17938444, 22420143, 9531040]
  }
};
// Los del medio que también juegan de lateral o de central, y quién cubre cada banda. Cuando salen menos de cuatro defensas, el que falta es uno de ellos
export const ATRAS = { car: { izq: [19244], der: [23799287], lateral: [22541248], central: [17938102] } };
