// Honor the model's sampling convention in the legacy renderer, just as the
// unified renderer does. Mip-trained SOGs need determinant/opacity compensation.
export function configureSplatSampling(material,resource,filterSize){
  const enabled=resource.antiAlias===true;
  material.setDefine("GSPLAT_AA",enabled);
  material.setDefine("GSPLAT_AA_MIXED",false);
  if(enabled)material.setParameter("antiAliasFilterSize",filterSize);
  material.update();
}
