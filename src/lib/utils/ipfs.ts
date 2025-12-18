export const parseIpfsUrl = (url: string) => {
  // console.log( '========>\n', url)
  const cid = url.split("ipfs://")[1];
  const cidAlt = url.split("https://ipfs.io/ipfs/")[1];

  // return `https://degen-ipfs.xastrobunny.workers.dev/image/${cid || cidAlt}`;
  return url
};
