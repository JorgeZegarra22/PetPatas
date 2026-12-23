export const catalogViews = [
  {
    value: 'ofertas',
    label: 'Ofertas',
    linkLabel: 'Ver Ofertas',
    matches: (_product, variants) => variants.some(({ precioOferta, precioOriginal }) =>
      precioOferta > 0 && Number(precioOferta) < Number(precioOriginal)
    ),
  },
  {
    value: 'alimentos',
    label: 'Alimentos',
    linkLabel: 'Alimentos',
    matches: product => product.categoria?.nombre?.toLowerCase().includes('alimento'),
  },
  {
    value: 'juguetes',
    label: 'Juguetes',
    linkLabel: 'Juguetes',
    matches: product => product.categoria?.nombre?.toLowerCase().includes('juguete'),
  },
  {
    value: 'accesorios',
    label: 'Accesorios',
    matches: product => product.categoria?.nombre?.toLowerCase().includes('accesorio'),
  },
];
