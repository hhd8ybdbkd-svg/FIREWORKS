// The preset ID is stored in the existing color column to preserve old wish records.
export const PRESETS = [
 {id:'solana',name:'Solana',color:'#9e6aff',source:'https://solana.com/branding',feature:'Three parallel bars; purple-to-green gradient.'},
 {id:'pepe',name:'Pepe',color:'#76dc62',source:'https://cryptorank.io/price/pepe',feature:'Green head, heavy-lidded white eyes, red lips.'},
 {id:'ponke',name:'Ponke',color:'#ffc36c',source:'https://www.ponke.xyz/',feature:'Brown monkey, tan face, sideways eyes, red grin.'},
 {id:'popcat',name:'Popcat',color:'#f9c5bd',source:'https://solanaecho.com/2025/11/19/top-solana-memecoins-to-watch-for-explosive-growth-in-2025',feature:'Brown-and-white cat, huge round open mouth.'},
 {id:'doge',name:'Doge',color:'#efbd75',source:'https://www.kinship.com/dog-lifestyle/doge-meme-dog-death-news',feature:'Kabosu’s three-quarter head, gold coat and side-eye.'},
 {id:'shib',name:'SHIB',color:'#ff6d36',source:'https://hypebae.com/2021/5/shiba-inu-token-dogecoin-killer-cryptcurrency-china-meme-explained-info',feature:'Red ring, orange frontal Shiba, brows, fangs.'},
 {id:'pnut',name:'PNUT',color:'#e4ae72',source:'https://pnutsol.com/',feature:'Peanut the squirrel, curling tail and cowboy hat.'},
 {id:'fwog',name:'FWOG',color:'#83e37e',source:'https://www.bitpanda.com/en/prices/fwog-fwog',feature:'Wide green head, oversized glossy black eyes, pink oval lips.'},
 {id:'dogwifhat',name:'Dogwifhat',color:'#f6b2c3',source:'https://coinmarketcap.com/currencies/dogwifhat/',feature:'Original Achi portrait with the original chunky knitted pink beanie.'},
 {id:'ansem',name:'Ansem',color:'#d2c9c4',source:'https://foresightnews.pro/article/detail/68601',feature:'Actual TOKEN2049 portrait silhouette: curly hair, expression and facial details.'},
 {id:'bonk',name:'BONK',color:'#ffc04b',source:'https://brand.bonkcoin.com/',feature:'Orange smiling Shiba with cream muzzle and red exclamation marks.'},
 {id:'pengu',name:'PENGU',color:'#83d9f9',source:'https://www.pudgypenguins.com/pages/pax-pengu',feature:'Round blue penguin, white belly, orange beak and pink cheeks.'},
 {id:'chillguy',name:'Chill Guy',color:'#dbb385',source:'https://knowyourmeme.com/memes/just-a-chill-guy-my-new-character',feature:'Tan dog with a smirk, gray sweater, hands in pockets, jeans and red shoes.'},
 {id:'gigachad',name:'GIGACHAD',color:'#d8d6dd',source:'https://knowyourmeme.com/memes/gigachad',feature:'Swept dark hair, sculpted cheekbones and distinctive angular beard and jaw.'},
 {id:'trollface',name:'Trollface',color:'#eeeae1',source:'https://knowyourmeme.com/memes/trollface',feature:'Asymmetrical smiling face with dramatic eyebrows and enormous crooked grin.'},
 {id:'wojak',name:'Wojak',color:'#e4ddcf',source:'https://knowyourmeme.com/memes/wojak',feature:'Bald head, downcast eyes, expressive frown and narrow neck.'},
 {id:'pumpfun',name:'Pump.fun',color:'#71ec9a',source:'https://pump.fun/',feature:'Diagonal green and white capsule.'},
 {id:'newyear2027',name:'2027',color:'#a985ff',source:'https://wish.gokudev.chatgpt.site/',feature:'Original four-digit New Year formation in the signature Solana gradient.'}
] as const;
export type Preset = typeof PRESETS[number];
export type PresetId = Preset['id'];
export const LEGACY_COLORS = ['gold','rose','violet','ice','emerald'];
export const LEGACY_SHAPES = ['bloom','ring','willow'];
export const presetFor=(id:string|undefined):Preset=>PRESETS.find(p=>p.id===id)||PRESETS[0];
export const validFirework=(color:string,shape:string)=>(shape==='portrait'&&PRESETS.some(p=>p.id===color))||(LEGACY_SHAPES.includes(shape)&&(['solana',...LEGACY_COLORS].includes(color)));
