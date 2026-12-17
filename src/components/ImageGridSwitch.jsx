import React from 'react';
import * as IG from './ImageGrid';
import ImageRow3 from './ImageRow3';

const Grid = IG.default;
const isGen = (x) => /gen-\d{10,}-/.test((x && (x.url || x.src)) || '');

export default function ImageGridSwitch(props) {
  const imgs = props.images || [];
  if (imgs.some(isGen)) return <Grid {...props} />;
  return <ImageRow3 {...props} />;
}