import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { catchError, of } from 'rxjs';

import { Product } from '../models/product';
import { ProductService } from './product.service';
import { ProductFilter } from '../models/product-filter';

/*~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~|
| Yellow Path                                                      |
|~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~|
| Aquí toca hacer varias cosas:                                    |
|                                                                  |
| 1. Debemos hacer que soldProductsResolver resuelva datos durante |
|    la naveación de la ruta '/reset', por tanto, haz lo que creas |
|    oportuno para ello. Como pista te diré: ResolveFn<T>.         |
|                                                                  |
| 2. Debemos resolver la colección de productos vendidos. Toca ir  |
|    a servidor a través de ProductService, que tendrás que        |
|    inyectar como dependencia. Además, debes crear un nuevo       |
|    ProductFilter que contemple el filtro a aplicar en servidor.  |
|    Fíjate en qué se diferencia un producto a la venta de uno     |
|    ya vendido; quizá te ayude con este punto.                    |
|~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~*/

// null si la API falla (caída, error del servidor): la ruta se activa igual y ProductResetComponent
// lo avisa. Sin esto el error del resolver cancelaba la navegación, como pasaba en el detalle: al
// abrir /reset directamente la página se quedaba en blanco con el error en la consola, y desde el
// listado el enlace «Reset de productos» no hacía nada.
export const soldProductsResolver: ResolveFn<Product[] | null> = () => {
  let filter: ProductFilter = {};
  filter.state = 'sold';

  return inject(ProductService)
    .getProducts(filter)
    .pipe(catchError(() => of(null)));
};
