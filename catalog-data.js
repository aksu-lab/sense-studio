// Some static hosts serve .gz with Content-Encoding: gzip. In that case fetch
// already decoded the body. Detect the format instead of decoding it twice.
async function catalogJSON(response){
 const blob=await response.blob()
 const magic=new Uint8Array(await blob.slice(0,2).arrayBuffer())
 if(magic[0]!==31||magic[1]!==139)return new Response(blob).json()
 return new Response(blob.stream().pipeThrough(new DecompressionStream('gzip'))).json()
}
