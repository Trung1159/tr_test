"""Builds the style library catalog: remotion/src/stylelab/items.json (+ gfonts.ts for the font section).
Music and SFX items come from prep_audio.py (public/stylelab/audio.json).

    python3 remotion/stylelab/gen_items.py
"""
import json, re, subprocess, sys
from pathlib import Path
REM = Path(__file__).resolve().parents[1]
OUT = REM / "src/stylelab/items.json"
items = []
def add(section, id, name, desc, tags, dur=10, **params):
    items.append({"section": section, "id": id, "name": name, "desc": desc, "tags": tags, "dur": dur, **({"params": params} if params else {})})

# ---------------- fonts (id, family, tags, description); gfonts.ts is generated from this list
FONTS = [
 ("be_vietnam_pro","Be Vietnam Pro",["sans","tiêu đề","thân","nhà Lucas"],"Font chính hiện tại – vẽ riêng cho tiếng Việt, dấu chồng gọn"),
 ("montserrat","Montserrat",["sans","geometric","tiêu đề"],"Tiêu đề hình học, mạnh, phổ biến"),
 ("inter","Inter",["sans","thân","UI"],"Chữ thân/CTA rất dễ đọc"),
 ("lexend","Lexend",["sans","thân","dễ đọc"],"Rộng, thoáng, đọc nhanh trên điện thoại"),
 ("plus_jakarta_sans","Plus Jakarta Sans",["sans","hiện đại"],"Hiện đại, startup/tech"),
 ("space_grotesk","Space Grotesk",["sans","tech"],"Tech, hơi cá tính"),
 ("bricolage_grotesque","Bricolage Grotesque",["sans","display","trend"],"Display trend 2025–26, cá tính"),
 ("archivo","Archivo",["sans","đậm"],"Đậm khoẻ, tin tức/quảng cáo"),
 ("unbounded","Unbounded",["display","rộng","tech"],"Rất rộng, tương lai"),
 ("josefin_sans","Josefin Sans",["sans","thanh lịch"],"Thanh lịch, vintage nhẹ"),
 ("quicksand","Quicksand",["tròn","dễ thương"],"Bo tròn, mềm mại"),
 ("comfortaa","Comfortaa",["tròn","dễ thương"],"Tròn, vui, trẻ"),
 ("roboto_condensed","Roboto Condensed",["condensed","thông số"],"Hẹp, nhồi nhiều chữ"),
 ("barlow_condensed","Barlow Condensed",["condensed","thể thao"],"Hẹp, thể thao, năng lượng"),
 ("oswald","Oswald",["condensed","poster"],"Poster, tiêu đề cao"),
 ("anton","Anton",["condensed","impact"],"Rất đậm kiểu Impact – hook"),
 ("big_shoulders","Big Shoulders",["condensed","display"],"Tiêu đề cao, công nghiệp"),
 ("saira","Saira",["tech","rộng"],"Tech, xe, gaming"),
 ("chakra_petch","Chakra Petch",["tech","góc cạnh"],"Góc cạnh, sci-fi"),
 ("tektur","Tektur",["tech","display"],"Cyber/tech display"),
 ("exo2","Exo 2",["tech","tương lai"],"Tương lai, điện tử"),
 ("kanit","Kanit",["sans","đậm","thể thao"],"Đậm, hơi nghiêng chất thể thao"),
 ("bungee","Bungee",["display","street"],"Biển hiệu, street"),
 ("paytone_one","Paytone One",["display","tròn đậm"],"Tròn đậm, vui, sale"),
 ("baloo2","Baloo 2",["tròn","đậm","vui"],"Tròn đậm, thân thiện"),
 ("playfair_display","Playfair Display",["serif","luxury"],"Serif sang trọng – slogan"),
 ("cormorant_garamond","Cormorant Garamond",["serif","luxury","mảnh"],"Serif mảnh, cao cấp"),
 ("eb_garamond","EB Garamond",["serif","cổ điển"],"Serif cổ điển, kể chuyện"),
 ("lora","Lora",["serif","thân"],"Serif dễ đọc cho câu dài"),
 ("prata","Prata",["serif","thời trang"],"Didone thời trang"),
 ("yeseva_one","Yeseva One",["serif","display"],"Serif display mềm, nữ tính"),
 ("alegreya","Alegreya",["serif","đậm"],"Serif văn học, đậm"),
 ("roboto_slab","Roboto Slab",["slab","chắc"],"Slab chắc chắn, kỹ thuật"),
 ("dancing_script","Dancing Script",["viết tay","script"],"Viết tay mềm – chữ ký"),
 ("pacifico","Pacifico",["viết tay","vui"],"Viết tay retro vui"),
 ("lobster","Lobster",["script","retro"],"Script retro đậm"),
 ("charm","Charm",["script","thanh"],"Script thanh, lãng mạn"),
 ("pattaya","Pattaya",["script","đậm"],"Script đậm, quảng cáo"),
]
FONTS += [
 ("alexandria","Alexandria",["sans","hình học","tech"],"Hình học rộng, hiện đại"),
 ("archivo_narrow","Archivo Narrow",["condensed","thông số"],"Hẹp gọn, chữ thông số"),
 ("bai_jamjuree","Bai Jamjuree",["tech","góc cạnh"],"Tech nhẹ, góc vát"),
 ("commissioner","Commissioner",["sans","thân"],"Sans mềm, dễ đọc"),
 ("epilogue","Epilogue",["sans","display"],"Grotesk đậm, tạp chí"),
 ("exo","Exo",["tech","tương lai"],"Tương lai, khoa học"),
 ("fira_sans","Fira Sans",["sans","thân"],"Thân bài rõ, nhân văn"),
 ("geist","Geist",["sans","tech","tối giản"],"Kiểu Vercel – tech tối giản"),
 ("geologica","Geologica",["sans","hiện đại"],"Hiện đại, hơi vuông"),
 ("hanken_grotesk","Hanken Grotesk",["sans","tối giản"],"Grotesk sạch"),
 ("hubot_sans","Hubot Sans",["sans","tech","rộng"],"Kiểu GitHub – tech mạnh"),
 ("ibm_plex_sans","IBM Plex Sans",["sans","tech","kỹ thuật"],"Kỹ thuật, doanh nghiệp"),
 ("inter_tight","Inter Tight",["sans","tiêu đề","apple"],"Inter khít cho tiêu đề – rất Apple"),
 ("jura","Jura",["tech","mảnh"],"Mảnh, sci-fi"),
 ("league_spartan","League Spartan",["sans","đậm","hình học"],"Hình học đậm, poster"),
 ("manrope","Manrope",["sans","hiện đại"],"Hiện đại, mềm"),
 ("mona_sans","Mona Sans",["sans","display"],"Display rộng, cá tính"),
 ("montserrat_alternates","Montserrat Alternates",["sans","cá tính"],"Montserrat với nét lạ mắt"),
 ("onest","Onest",["sans","thân"],"Sans trung tính, đọc tốt"),
 ("suse","SUSE",["sans","tech"],"Tech gọn"),
 ("tiktok_sans","TikTok Sans",["sans","TikTok"],"Font chính chủ TikTok"),
 ("wix_madefor_display","Wix Madefor Display",["sans","display"],"Display thân thiện"),
 ("zalando_sans_expanded","Zalando Sans Expanded",["sans","rộng","thời trang"],"Rất rộng, thời trang"),
 ("genos","Genos",["tech","condensed"],"Tech hẹp, mảnh"),
 ("goldman","Goldman",["tech","display"],"Gaming, góc cạnh"),
 ("tilt_warp","Tilt Warp",["display","3d"],"Méo 3D vui"),
 ("tourney","Tourney",["display","thể thao"],"Thể thao nghiêng"),
 ("black_ops_one","Black Ops One",["display","stencil","quân sự"],"Stencil quân sự"),
 ("saira_stencil","Saira Stencil",["display","stencil","tech"],"Stencil tech"),
 ("major_mono_display","Major Mono Display",["mono","display"],"Mono hình học lạ"),
 ("xanh_mono","Xanh Mono",["mono","serif","Việt"],"Mono có chân – tác giả Việt"),
 ("jetbrains_mono","JetBrains Mono",["mono","code"],"Code, terminal"),
 ("space_mono","Space Mono",["mono","retro tech"],"Mono retro tech"),
 ("league_gothic","League Gothic",["condensed","poster"],"Rất hẹp, cao – poster"),
 ("fjalla_one","Fjalla One",["condensed","tiêu đề"],"Hẹp đậm, tin tức"),
 ("francois_one","Francois One",["condensed","đậm"],"Hẹp đậm, quảng cáo"),
 ("yanone_kaffeesatz","Yanone Kaffeesatz",["condensed","nhẹ"],"Hẹp nhẹ nhàng"),
 ("dela_gothic_one","Dela Gothic One",["display","rất đậm"],"Siêu đậm kiểu Nhật"),
 ("bungee_outline","Bungee Outline",["display","outline"],"Chữ rỗng viền"),
 ("rowdies","Rowdies",["display","vui"],"Đậm vui, quảng cáo"),
 ("protest_strike","Protest Strike",["display","cá tính"],"Đậm méo, street"),
 ("alfa_slab_one","Alfa Slab One",["slab","poster"],"Slab siêu đậm, poster"),
 ("calistoga","Calistoga",["display","retro"],"Retro mềm, thân thiện"),
 ("libre_bodoni","Libre Bodoni",["serif","didone","luxury"],"Bodoni – thời trang cao cấp"),
 ("fraunces","Fraunces",["serif","tạp chí"],"Serif mềm, tạp chí"),
 ("playfair_display_sc","Playfair Display SC",["serif","chữ hoa","luxury"],"Chữ hoa nhỏ sang trọng"),
 ("cormorant_unicase","Cormorant Unicase",["serif","luxury"],"Unicase thanh lịch"),
 ("luxurious_roman","Luxurious Roman",["serif","luxury","La Mã"],"La Mã cổ điển"),
 ("viaoda_libre","Viaoda Libre",["serif","display"],"Didone tương phản cao"),
 ("bona_nova","Bona Nova",["serif","cổ điển"],"Serif cổ điển Ba Lan"),
 ("noto_serif_display","Noto Serif Display",["serif","display","luxury"],"Serif display tương phản"),
 ("newsreader","Newsreader",["serif","báo chí"],"Báo chí, kể chuyện"),
 ("gfs_didot","GFS Didot",["serif","didone"],"Didot cổ điển"),
 ("great_vibes","Great Vibes",["script","luxury"],"Script sang – thiệp"),
 ("alex_brush","Alex Brush",["script","bút"],"Bút lông thanh"),
 ("pinyon_script","Pinyon Script",["script","cổ điển"],"Copperplate cổ điển"),
 ("italianno","Italianno",["script","mảnh"],"Script mảnh, nghiêng"),
 ("luxurious_script","Luxurious Script",["script","luxury"],"Script luxury bay bổng"),
 ("ms_madi","Ms Madi",["script","chữ ký"],"Chữ ký nhanh"),
 ("playball","Playball",["script","thể thao retro"],"Script thể thao retro"),
 ("sansita_swashed","Sansita Swashed",["display","swash"],"Đậm có đuôi bay"),
 ("mansalva","Mansalva",["viết tay","marker"],"Bút marker"),
 ("shantell_sans","Shantell Sans",["viết tay","vui"],"Viết tay vui, dễ đọc"),
 ("patrick_hand","Patrick Hand",["viết tay","ghi chú"],"Ghi chú viết tay"),
 ("itim","Itim",["viết tay","tròn"],"Tròn, viết tay"),
 ("grandstander","Grandstander",["display","trẻ con","vui"],"Tròn nảy, vui"),
]
FONTS += [  # third batch (Nov 2026)
 ("roboto","Roboto",["sans","thân","UI"],"Phổ thông nhất, trung tính"),
 ("open_sans","Open Sans",["sans","thân"],"Thân thiện, dễ đọc ở cỡ nhỏ"),
 ("nunito","Nunito",["sans","tròn","thân"],"Bo tròn nhẹ, thân thiện"),
 ("nunito_sans","Nunito Sans",["sans","thân"],"Nunito không bo – gọn gàng"),
 ("raleway","Raleway",["sans","thanh lịch","tiêu đề"],"Thanh lịch, mảnh, tiêu đề sang"),
 ("work_sans","Work Sans",["sans","hiện đại"],"Grotesk hiện đại, dễ phối"),
 ("mulish","Mulish",["sans","tối giản"],"Tối giản, sạch"),
 ("public_sans","Public Sans",["sans","trung tính"],"Trung tính, kiểu cơ quan"),
 ("libre_franklin","Libre Franklin",["sans","báo chí"],"Franklin Gothic – báo chí, quảng cáo"),
 ("noto_sans","Noto Sans",["sans","thân"],"Chuẩn Google, dấu đẹp"),
 ("noto_sans_display","Noto Sans Display",["sans","display"],"Noto cho tiêu đề lớn"),
 ("cabin","Cabin",["sans","nhân văn"],"Nhân văn, ấm"),
 ("chivo","Chivo",["sans","grotesk","đậm"],"Grotesk đậm, tạp chí"),
 ("barlow","Barlow",["sans","thể thao"],"Hơi vuông, năng động"),
 ("barlow_semi_condensed","Barlow Semi Condensed",["condensed","thể thao"],"Hẹp vừa, thông số"),
 ("asap","Asap",["sans","UI"],"Gọn, bo nhẹ"),
 ("asap_condensed","Asap Condensed",["condensed"],"Hẹp, nhiều chữ"),
 ("encode_sans","Encode Sans",["sans","kỹ thuật"],"Kỹ thuật, rõ"),
 ("encode_sans_expanded","Encode Sans Expanded",["sans","rộng"],"Rộng, sang"),
 ("encode_sans_condensed","Encode Sans Condensed",["condensed"],"Hẹp kỹ thuật"),
 ("lexend_deca","Lexend Deca",["sans","dễ đọc"],"Lexend rộng hơn một nấc"),
 ("lexend_giga","Lexend Giga",["sans","rộng"],"Rất rộng, tech"),
 ("lexend_zetta","Lexend Zetta",["sans","siêu rộng"],"Siêu rộng, logo"),
 ("maven_pro","Maven Pro",["tech","tròn"],"Tech mềm"),
 ("overpass","Overpass",["sans","biển báo"],"Kiểu biển báo giao thông"),
 ("questrial","Questrial",["hình học","tối giản"],"Hình học tối giản"),
 ("varela_round","Varela Round",["tròn","thân thiện"],"Tròn, UI thân thiện"),
 ("dosis","Dosis",["tròn","hẹp"],"Tròn hẹp, nhẹ nhàng"),
 ("signika","Signika",["sans","biển hiệu"],"Biển hiệu, dễ đọc xa"),
 ("prompt","Prompt",["sans","đậm","quảng cáo"],"Đậm hiện đại, quảng cáo"),
 ("mitr","Mitr",["tròn","đậm"],"Tròn đậm, vui"),
 ("sarabun","Sarabun",["sans","thân"],"Thân bài mềm"),
 ("readex_pro","Readex Pro",["sans","rộng"],"Rộng, dễ đọc"),
 ("reddit_sans","Reddit Sans",["sans","mxh"],"Sans mạng xã hội"),
 ("radio_canada","Radio Canada",["sans","báo chí"],"Truyền thông, rõ ràng"),
 ("familjen_grotesk","Familjen Grotesk",["grotesk","tạp chí"],"Grotesk Bắc Âu"),
 ("darker_grotesque","Darker Grotesque",["grotesk","mảnh"],"Grotesk cao, mảnh"),
 ("anybody","Anybody",["display","rộng"],"Biến thể rộng, cá tính"),
 ("georama","Georama",["sans","display"],"Display co giãn"),
 ("inclusive_sans","Inclusive Sans",["sans","dễ đọc"],"Tối ưu dễ đọc"),
 ("afacad","Afacad",["sans","hiện đại"],"Hiện đại, hơi hẹp"),
 ("alata","Alata",["hình học","tiêu đề"],"Hình học, tiêu đề gọn"),
 ("ar_one_sans","AR One Sans",["sans","tech"],"Tech, AR/VR"),
 ("sn_pro","SN Pro",["sans","tròn","UI"],"UI bo tròn"),
 ("livvic","Livvic",["tròn","mềm"],"Mềm, thân thiện"),
 ("red_rose","Red Rose",["display","mạnh"],"Display mạnh, poster"),
 ("zalando_sans","Zalando Sans",["sans","thời trang"],"Sans thời trang"),
 ("wix_madefor_text","Wix Madefor Text",["sans","thân"],"Thân bài thân thiện"),
 ("cal_sans","Cal Sans",["display","startup"],"Display startup đậm"),
 ("fira_sans_condensed","Fira Sans Condensed",["condensed"],"Fira hẹp"),
 ("fira_sans_extra_condensed","Fira Sans Extra Condensed",["condensed","rất hẹp"],"Rất hẹp, nhồi chữ"),
 ("saira_condensed","Saira Condensed",["condensed","tech"],"Tech hẹp"),
 ("saira_extra_condensed","Saira Extra Condensed",["condensed","tech"],"Tech rất hẹp"),
 ("alumni_sans","Alumni Sans",["condensed","cao"],"Cao, hẹp, poster"),
 ("big_shoulders_inline","Big Shoulders Inline",["display","viền trong"],"Chữ có rãnh trong, công nghiệp"),
 ("bungee_inline","Bungee Inline",["display","street"],"Bungee có rãnh"),
 ("bungee_shade","Bungee Shade",["display","3d"],"Bungee đổ khối"),
 ("bungee_spice","Bungee Spice",["display","màu"],"Bungee màu gradient sẵn"),
 ("bangers","Bangers",["display","truyện tranh"],"Truyện tranh, hài"),
 ("sigmar","Sigmar",["display","tròn đậm"],"Tròn đậm, retro"),
 ("lalezar","Lalezar",["display","đậm"],"Đậm, quảng cáo"),
 ("chonburi","Chonburi",["serif","display"],"Serif display tương phản"),
 ("potta_one","Potta One",["brush","display"],"Bút lông đậm"),
 ("cherry_bomb_one","Cherry Bomb One",["tròn","dễ thương"],"Tròn mập, dễ thương"),
 ("coiny","Coiny",["tròn","vui"],"Tròn vui, game"),
 ("denk_one","Denk One",["display","vui"],"Đậm vui"),
 ("vina_sans","Vina Sans",["condensed","Việt","poster"],"Condensed poster – tác giả Việt"),
 ("handjet","Handjet",["pixel","LED"],"Chữ ma trận LED"),
 ("tilt_neon","Tilt Neon",["neon","display"],"Ống neon"),
 ("tilt_prism","Tilt Prism",["display","khối"],"Lăng kính nhiều nét"),
 ("nabla","Nabla",["3d","màu"],"Khối isometric màu"),
 ("honk","Honk",["3d","màu"],"Khối 3D màu, vui"),
 ("foldit","Foldit",["display","gập"],"Gập giấy nhiều màu"),
 ("kablammo","Kablammo",["display","vui"],"Méo vui, hoạt hình"),
 ("protest_riot","Protest Riot",["display","street"],"Đậm street"),
 ("protest_revolution","Protest Revolution",["brush","street"],"Bút lông biểu tình"),
 ("unica_one","Unica One",["hẹp","tech"],"Hẹp chữ hoa, tech"),
 ("play","Play",["tech"],"Tech gọn, game"),
 ("monda","Monda",["tech"],"Tech, màn hình"),
 ("recursive","Recursive",["sans","mono","code"],"Lai sans–mono"),
 ("roboto_mono","Roboto Mono",["mono","code"],"Mono trung tính"),
 ("ibm_plex_mono","IBM Plex Mono",["mono","kỹ thuật"],"Mono kỹ thuật"),
 ("source_code_pro","Source Code Pro",["mono","code"],"Mono code"),
 ("inconsolata","Inconsolata",["mono","code"],"Mono hẹp"),
 ("geist_mono","Geist Mono",["mono","tech"],"Mono kiểu Vercel"),
 ("victor_mono","Victor Mono",["mono","code"],"Mono nghiêng có nét"),
 ("overpass_mono","Overpass Mono",["mono"],"Mono biển báo"),
 ("merriweather","Merriweather",["serif","thân"],"Serif dễ đọc trên màn hình"),
 ("noto_serif","Noto Serif",["serif","thân"],"Serif chuẩn, dấu đẹp"),
 ("crimson_pro","Crimson Pro",["serif","sách"],"Serif sách"),
 ("literata","Literata",["serif","sách"],"Serif đọc sách"),
 ("spectral","Spectral",["serif","thanh lịch"],"Serif thanh, màn hình"),
 ("vollkorn","Vollkorn",["serif","cổ điển"],"Serif cổ điển đậm"),
 ("bitter","Bitter",["slab","thân"],"Slab dễ đọc"),
 ("old_standard_tt","Old Standard TT",["serif","cổ điển"],"Kiểu sách thế kỷ 19"),
 ("cormorant_sc","Cormorant SC",["serif","chữ hoa","luxury"],"Chữ hoa nhỏ Cormorant"),
 ("roboto_serif","Roboto Serif",["serif","hiện đại"],"Serif hiện đại"),
 ("gelasio","Gelasio",["serif","thân"],"Serif kiểu Georgia"),
 ("ibm_plex_serif","IBM Plex Serif",["serif","kỹ thuật"],"Serif doanh nghiệp"),
 ("playfair","Playfair",["serif","display"],"Playfair bản co giãn"),
 ("montagu_slab","Montagu Slab",["slab","display"],"Slab display tương phản"),
 ("texturina","Texturina",["serif","gothic"],"Gothic dễ đọc"),
 ("grenze_gotisch","Grenze Gotisch",["blackletter","gothic"],"Chữ gothic, rock"),
 ("fruktur","Fruktur",["blackletter"],"Blackletter mềm"),
 ("bevan","Bevan",["slab","đậm"],"Slab siêu đậm"),
 ("philosopher","Philosopher",["sans","cổ điển"],"Sans có nét cổ"),
 ("allura","Allura",["script","thanh lịch"],"Script thanh lịch"),
 ("allison","Allison",["script","mảnh"],"Script mảnh, nhanh"),
 ("arizonia","Arizonia",["script","cổ điển"],"Script cổ điển"),
 ("bad_script","Bad Script",["viết tay","mảnh"],"Viết tay mảnh"),
 ("birthstone","Birthstone",["script","luxury"],"Script luxury"),
 ("corinthia","Corinthia",["script","luxury"],"Copperplate sang"),
 ("ephesis","Ephesis",["script"],"Script mềm"),
 ("hurricane","Hurricane",["script","bút"],"Bút lông nhanh"),
 ("imperial_script","Imperial Script",["script","cổ điển"],"Script hoàng gia"),
 ("lavishly_yours","Lavishly Yours",["script","luxury"],"Script bay bổng"),
 ("moon_dance","Moon Dance",["script","nghệ thuật"],"Script nghệ thuật"),
 ("monte_carlo","MonteCarlo",["script","luxury"],"Script kiểu thiệp"),
 ("style_script","Style Script",["script","retro"],"Script retro đậm"),
 ("the_nautigal","The Nautigal",["script","mảnh"],"Script mảnh dài"),
 ("water_brush","Water Brush",["brush","nghệ thuật"],"Bút nước"),
 ("windsong","WindSong",["script","bay bổng"],"Script bay bổng"),
 ("meow_script","Meow Script",["script","vui"],"Script vui"),
 ("merienda","Merienda",["viết tay","đậm"],"Viết tay đậm, ấm"),
 ("sriracha","Sriracha",["viết tay","vui"],"Viết tay bút dạ"),
 ("mali","Mali",["viết tay","trẻ"],"Viết tay trẻ con"),
 ("pangolin","Pangolin",["viết tay","ghi chú"],"Ghi chú tròn"),
 ("amatic_sc","Amatic SC",["viết tay","hẹp"],"Viết tay hẹp chữ hoa"),
 ("fuzzy_bubbles","Fuzzy Bubbles",["viết tay","tròn"],"Bong bóng mềm"),
 ("grape_nuts","Grape Nuts",["viết tay","ghi chú"],"Ghi chú bút bi"),
 ("playpen_sans","Playpen Sans",["viết tay","dễ đọc"],"Viết tay dễ đọc, giáo dục"),
 ("sedgwick_ave","Sedgwick Ave",["graffiti","street"],"Graffiti street"),
 ("square_peg","Square Peg",["viết tay","nghệ thuật"],"Viết tay nghệ thuật"),
 ("gluten","Gluten",["display","tròn","vui"],"Tròn dẻo, đồ ăn"),
 ("borel","Borel",["script","tròn"],"Script tròn học trò"),
]
# module = google-fonts import name; weight = heaviest normal weight up to 800
_info = json.loads(subprocess.run(["node", "-e", """
const fs=require('fs');const d=require.resolve('@remotion/google-fonts/package.json').replace('package.json','dist/esm');
const out=[];for(const f of fs.readdirSync(d)){if(!/^[A-Z][A-Za-z0-9]*\.mjs$/.test(f))continue;const n=f.slice(0,-4);
try{const i=require('@remotion/google-fonts/'+n).getInfo();if(i.subsets.includes('vietnamese'))out.push([n,i.fontFamily,Object.keys(i.fonts.normal||{})])}catch(e){}}
console.log(JSON.stringify(out))"""], cwd=REM, capture_output=True, text=True, check=True).stdout)
_by = {re.sub(r"[^A-Za-z0-9]", "", fam).lower(): (mod, w) for mod, fam, w in _info}
_by.update({mod.lower(): (mod, w) for mod, fam, w in _info})
gf_lines = []
for id, name, tags, desc in FONTS:
    mod, ws = _by[re.sub(r"[^A-Za-z0-9]", "", name).lower()]
    w = next(x for x in ["800", "700", "900", "600", "500", "400"] if x in ws)
    gf_lines.append((id, mod, w, ["400"] if "400" in ws and w != "400" else []))
    add("font", id, name, desc, tags)
assert len({g[0] for g in gf_lines}) == len(gf_lines), "duplicate font id"
(REM / "src/stylelab/gfonts.ts").write_text(
    "// Generated by remotion/stylelab/gen_items.py: Google Fonts with a Vietnamese subset, loaded only when a\n"
    "// preview shows them.\n"
    + "".join(f'import * as {m} from "@remotion/google-fonts/{m}";\n' for m in sorted({g[1] for g in gf_lines}))
    + "\n// eslint-disable-next-line @typescript-eslint/no-explicit-any\n"
    + "type Mod = { loadFont: (...a: any[]) => { fontFamily: string } };\n// id → [module, display weight, extra weights to load]\n"
    + "export const GFONTS: Record<string, [Mod, string, string[]]> = {\n"
    + "".join(f'  {i}: [{m}, "{w}", {json.dumps(x)}],\n' for i, m, w, x in gf_lines) + "};\n\n"
    + """const loaded: Record<string, { family: string; weight: number }> = {};
export const loadGFont = (id: string) => {
  if (!loaded[id]) {
    const [m, w, extra] = GFONTS[id] ?? GFONTS.be_vietnam_pro;
    const { fontFamily } = m.loadFont("normal", {
      weights: [w, ...extra],
      subsets: ["vietnamese", "latin"],
    });
    loaded[id] = { family: fontFamily, weight: Number(w) };
  }
  return loaded[id];
};
""", encoding="utf-8")

# ---------------- text effects
T = [
 ("fade_up","Mờ dâng lên","An toàn cho mọi dòng chữ",["nhẹ","mặc định"],{}),
 ("blur_in","Lấy nét từ mờ","Tiêu đề sang, chậm rãi",["nhẹ","sang"],{}),
 ("typewriter","Gõ chữ","POV, kể chuyện, thông số",["kể chuyện"],{"text1":"POV: mang máy đi dán skin"}),
 ("word_pop","Bật từng từ","Hook năng lượng kiểu TikTok",["hook","năng lượng"],{}),
 ("char_rise","Từng ký tự trồi lên","Tiêu đề ngắn, tinh tế",["tinh tế"],{}),
 ("mask_reveal","Lộ từ mép cắt","Kiểu keynote Apple",["apple","sang"],{}),
 ("slide_left","Trượt từ trái","Nhãn bước, chuyển ý",["bước"],{}),
 ("zoom_settle","Thu từ lớn về","Hook gây chú ý ngay khung đầu",["hook"],{}),
 ("tracking_in","Giãn chữ khép lại","Logo, tên thương hiệu",["sang","logo"],{"text1":"LUCAS SKIN"}),
 ("shine_sweep","Vệt sáng lướt","Tên sản phẩm, khoe thành phẩm",["sang","reveal"],{}),
 ("neon_glow","Neon nhấp nháy","Tech, đêm, gaming",["tech","neon"],{"text1":"LUCAS SKIN"}),
 ("outline_fill","Viền rồi đổ đầy","Nhấn từ khoá",["nhấn"],{}),
 ("gradient_flow","Gradient chảy","Trẻ trung, nhiều màu",["trẻ"],{}),
 ("flip3d","Lật 3D từng từ","Chuyển ý, đếm bước",["3d"],{}),
 ("bounce_drop","Rơi nảy","Vui nhộn, hook",["vui","hook"],{}),
 ("karaoke","Tô màu theo nhịp","Slogan theo beat",["beat"],{}),
 ("underline_draw","Gạch chân vẽ ra","Nhấn lợi ích",["nhấn","lợi ích"],{}),
 ("marker_highlight","Bút dạ quang","Ý chính, giải thích",["nhấn"],{}),
 ("scramble","Giải mã ký tự","Tech, số bước",["tech"],{"text1":"01 · MẶT LƯNG","text2":"02 · KÊ TAY"}),
 ("wave","Sóng chữ","Vui, nhẹ",["vui"],{}),
 ("glitch_rgb","Glitch RGB","Tech/cyber",["tech","mạnh"],{"text1":"TECH SKIN"}),
 ("box_pop","Hộp nền bật ra","Nhãn lợi ích, bước",["lợi ích","nhà Lucas"],{"text1":"Chống trầy mặt đáy","text2":"Ôm khít từng mép"}),
 ("split_line","Tách đôi theo vạch","Tiêu đề + phụ đề",["sang"],{"text1":"Skin MacBook Air M3 màu Midnight","text2":"Bóc dán hoàn hảo không bọt khí"}),
 ("long_shadow","Bóng đổ dài","Retro, poster",["retro"],{}),
 ("chrome_metal","Kim loại chrome","Tech sang, tên máy",["tech","sang"],{"text1":"MacBook Pro","text2":"Space Black"}),
 ("gold_luxury","Vàng sang trọng","Luxury, slogan",["luxury"],{"text1":"Lucas Skin","text2":"Đẹp như chưa dán"}),
 ("glass_plate","Kính mờ","Nhãn trên nền nhiều chi tiết",["nhà Lucas","sang"],{"text1":"Giữ nguyên màu máy","text2":"Tháo không để keo"}),
 ("stamp","Đóng dấu","Cảnh báo, 'ĐỈNH', giá",["mạnh","sale"],{"text1":"Đỉnh thật sự","text2":"Không keo"}),
 ("counter","Đếm số","'60 giây', '100%', giá",["số"],{"text1":"Chỉ 60 giây là xong","text2":"Bảo vệ 100% mặt máy"}),
 ("rotate_in","Xoay vào từng từ","Năng động",["năng lượng"],{}),
 ("stroke_draw","Vẽ nét chữ","Mở đầu, chữ ký",["tinh tế"],{"text1":"Lucas Skin","text2":"Hoàn hảo"}),
 ("emoji_burst","Bung emoji","Kết quả vui, khen",["vui"],{"text1":"Xong rồi nè!","text2":"Quá đẹp luôn"}),
 ("spotlight","Rọi đèn","Reveal sản phẩm",["reveal","sang"],{}),
 ("two_tone","Tiêu đề 2 màu","Tiêu đề signature của Lucas (màu nhấn theo máy)",["nhà Lucas"],{}),
 ("lower_third","Thanh tên (lower third)","Giới thiệu sản phẩm/người",["thông tin"],{"text1":"Skin MacBook Air M3","text2":"Màn hình từ tính"}),
 ("caption_pop","Phụ đề TikTok từng từ","Phụ đề lời nói, vlog",["phụ đề","vlog"],{"text1":"Hôm nay dán skin cho em Air nè","text2":"Màu này hợp quá trời luôn"}),
]
for id, name, desc, tags, p in T:
    add("text", id, name, desc, tags, **p)

# ---------------- transitions
G = ["nhẹ","nhà Lucas"]
for id, name, desc, tags, td in [
 ("cut","Cắt thẳng","Trong cùng một bước, như quay liền",G,0.1),
 ("dissolve","Hoà tan","Đổi bước nhẹ nhàng",G,0.6),
 ("dreamy","Mơ màng","Mờ + sáng, luxury/aesthetic",["nhẹ","sang"],0.9),
 ("dip_black","Nhúng đen","Kết thúc chương, sang cảnh mới",G,0.8),
 ("dip_white","Nhúng trắng","Reveal thành phẩm",["nhẹ"],0.6),
 ("blur_dissolve","Hoà tan mờ","Intro → thân bài",G,0.7),
 ("zoom_in","Zoom xuyên","Đi sâu vào chi tiết",["mạnh"],0.5),
 ("zoom_out","Zoom lùi","Lùi ra toàn cảnh",["vừa"],0.5),
 ("zoom_blur","Zoom mờ","Zoom nhẹ có nhoè",["nhẹ"],0.6),
 ("match_zoom","Cắt khớp zoom","Nối 2 cảnh cùng bố cục",["vừa","match cut"],0.5),
 ("slide_left","Trượt phủ ngang","Cảnh mới trượt đè lên",["vừa"],0.5),
 ("slide_up","Trượt phủ lên","Kiểu lướt TikTok",["vừa"],0.5),
 ("push_left","Đẩy ngang","Hai cảnh đẩy nhau",["vừa"],0.5),
 ("push_up","Đẩy dọc","Đẩy lên kiểu feed",["vừa"],0.5),
 ("whip_pan","Lia nhanh ngang","Năng lượng cao, đi kèm whoosh",["mạnh"],0.35),
 ("whip_vertical","Lia nhanh dọc","Năng lượng cao",["mạnh"],0.35),
 ("apple_slide","Trượt thu nhỏ (Apple)","Keynote, sản phẩm",["sang"],0.7),
 ("wipe_linear","Quét cứng","Trước/sau rõ ràng",["vừa"],0.5),
 ("wipe_soft","Quét mềm","Quét có biên mờ",["nhẹ"],0.6),
 ("wipe_diagonal","Quét chéo","Năng động",["vừa"],0.5),
 ("iris_circle","Mở tròn","Tập trung vào giữa",["vừa"],0.6),
 ("iris_rect","Mở khung bo góc","Kiểu app/UI",["vừa"],0.6),
 ("barn_door","Mở cửa đôi","Reveal",["vừa"],0.6),
 ("clock_wipe","Quét kim đồng hồ","Thời gian trôi, đếm giờ",["vừa"],0.7),
 ("blinds","Rèm sáo","Trang trí, retro",["vừa"],0.6),
 ("spin","Xoay","Vui nhộn",["mạnh"],0.5),
 ("flip3d","Lật 3D","Lật trang, trước/sau",["vừa","3d"],0.6),
 ("cube","Khối lập phương","3D, giới thiệu nhiều mặt máy",["vừa","3d"],0.7),
 ("squeeze","Ép ngang","Vui, nhanh",["mạnh"],0.4),
 ("stretch","Kéo giãn dọc","Nhanh, kéo giãn",["mạnh"],0.4),
 ("light_leak","Rò sáng","Ấm áp, cinematic",["nhẹ","cinematic"],0.9),
 ("film_burn","Cháy phim","Retro film",["vừa","retro"],0.8),
 ("glow_flash","Loé sáng mềm","Reveal, khoe thành phẩm",["nhẹ"],0.6),
 ("glitch","Glitch","Tech/cyber, đi kèm SFX glitch",["mạnh","tech"],0.4),
 ("shake_cut","Rung khi cắt","Cú đập theo beat/impact",["mạnh"],0.3),
]:
    add("transition", id, name, desc, tags, td=td)

# ---------------- grades
F = ["giữ màu skin"]
for id, name, desc, tags in [
 ("contrast_pop","Tương phản nổi","Mặc định nhà Lucas, giữ màu thật",F+["nhà Lucas"]),
 ("silver","Bạc","Máy bạc/space gray",F),
 ("vivid","Rực rỡ","Skin màu tươi",F+["nhà Lucas"]),
 ("classic_chrome","Classic Chrome","Trung tính kiểu Fuji",F),
 ("soft_light","Ánh sáng mềm","Dịu, ít tương phản",F),
 ("apple_crisp","Trong trẻo (Apple)","Sạch, nét, sáng",F),
 ("tech_clean","Tech sạch","Hơi lạnh, công nghệ",F),
 ("teal_orange","Teal & Orange","Điện ảnh Hollywood",["cinematic"]),
 ("warm_golden","Vàng ấm","Ấm áp, vlog",["ấm"]),
 ("cool_blue","Xanh lạnh","Lạnh, tech",["lạnh"]),
 ("matte_film","Phim matte","Đen nâng, kiểu phim",["film"]),
 ("faded_film","Phim bạc màu","Hoài cổ, có grain",["film","retro"]),
 ("bw_classic","Đen trắng","Cổ điển",["bw"]),
 ("bw_noir","Noir","Đen trắng tương phản mạnh",["bw","kịch tính"]),
 ("sepia_vintage","Sepia cổ","Vintage",["retro"]),
 ("kodak_warm","Kodak ấm","Màu phim Kodak",["film","ấm"]),
 ("fuji_green","Fuji xanh lá","Màu phim Fuji",["film"]),
 ("moody_dark","Tối tâm trạng","Moody, sang",["tối"]),
 ("bright_airy","Sáng thoáng","Trong trẻo, nhẹ",["sáng"]),
 ("pastel","Pastel","Dịu, dễ thương",["aesthetic"]),
 ("cyberpunk","Cyberpunk","Hồng – cyan",["tech","mạnh"]),
 ("neon_night","Đêm neon","Tím đêm, tech",["tech","tối"]),
 ("desert","Sa mạc","Cam nóng",["ấm"]),
 ("cold_steel","Thép lạnh","Kim loại, ít màu",["lạnh"]),
 ("luxury_gold","Vàng luxury","Sang trọng, vignette",["luxury"]),
 ("rose","Hồng phấn","Nữ tính",["aesthetic"]),
 ("cross_process","Cross process","Màu lệch thời trang",["mạnh"]),
 ("bleach_bypass","Bleach bypass","Bạc màu, gai góc",["kịch tính"]),
 ("high_key","High-key","Rất sáng",["sáng"]),
 ("low_key","Low-key","Rất tối, vignette",["tối"]),
 ("vhs_retro","VHS retro","Scanline + grain",["retro"]),
 ("sunset_glow","Hoàng hôn","Cam hồng",["ấm"]),
 ("mint_fresh","Bạc hà","Tươi mát",["aesthetic"]),
 ("dramatic_hdr","HDR kịch tính","Tương phản + bão hoà",["kịch tính"]),
 ("lomo","Lomo","Bão hoà + vignette đậm",["retro"]),
 ("duotone","Duotone","Hai màu xanh–cam",["mạnh"]),
]:
    add("grade", id, name, desc, tags)

# ---------------- camera
for id, name, desc, tags in [
 ("static","Khung tĩnh","Để thao tác tự nói",["nhẹ"]),
 ("push_in_slow","Đẩy vào chậm","Mặc định cho cảnh giữ",["nhẹ","nhà Lucas"]),
 ("pull_out_slow","Kéo ra chậm","Mở toàn cảnh, outro",["nhẹ"]),
 ("punch_in","Punch-in chi tiết","Nhấn chi tiết giữa cảnh",["vừa","nhà Lucas"]),
 ("punch_in_out","Punch-in rồi trả","Nhấn rồi về khung",["vừa"]),
 ("ken_burns_lr","Lia trái → phải","Ken Burns ngang",["nhẹ"]),
 ("ken_burns_rl","Lia phải → trái","Ken Burns ngang",["nhẹ"]),
 ("pan_up","Lia lên","Khoe từ dưới lên",["nhẹ"]),
 ("pan_down","Lia xuống","Từ trên xuống",["nhẹ"]),
 ("drift_diag","Trôi chéo","Chuyển động tự nhiên",["nhẹ"]),
 ("rotate_drift","Xoay trôi","Cảm giác bay",["nhẹ"]),
 ("rotate_push","Xoay & đẩy","Năng động hơn push-in",["vừa"]),
 ("dutch_tilt","Nghiêng Dutch","Cá tính, kịch tính",["vừa"]),
 ("handheld","Cầm tay","Vlog, chân thực",["vlog"]),
 ("breathing","Thở (zoom lặp)","Cảnh giữ lâu đỡ chán",["nhẹ"]),
 ("float","Lơ lửng","Sản phẩm bay nhẹ",["nhẹ"]),
 ("impact_shake","Rung impact","Theo cú đập/beat",["mạnh"]),
 ("beat_pulse","Nhịp beat","Zoom phập theo beat",["beat"]),
 ("bounce_zoom","Zoom nảy","Zoom theo nhịp",["beat"]),
 ("zoom_steps","Zoom bậc thang","3 nấc zoom theo beat",["beat"]),
 ("spring_zoom","Zoom lò xo","Vào cảnh có nảy",["vừa"]),
 ("roll_in","Lăn vào","Vào cảnh xoay nảy",["mạnh"]),
 ("crash_zoom","Crash zoom","Zoom giật meme/hook",["mạnh"]),
 ("zoom_out_reveal","Zoom lùi reveal","Từ chi tiết ra toàn cảnh",["reveal"]),
 ("snap_detail","Zoom chớp vào chi tiết","Chỉ vào 1 điểm",["vừa"]),
 ("whip_in","Lia vào cảnh","Vào cảnh có motion blur",["mạnh"]),
 ("orbit","Quay quanh (3D)","Khoe sản phẩm",["sang","3d"]),
 ("parallax_tilt","Nghiêng phối cảnh","3D nhẹ",["sang","3d"]),
 ("focus_pull","Kéo nét","Mở/kết cảnh bằng lấy nét",["cinematic"]),
 ("slow_mo_push","Slow-mo 0.5x + đẩy","Outro, khoe thành phẩm",["slow-mo","nhà Lucas"]),
 ("slow_mo_static","Slow-mo 0.5x","Thao tác đẹp, ASMR",["slow-mo"]),
 ("fast_forward","Tua nhanh 1.8x","Bước dài, nhàm",["tua"]),
 ("freeze_zoom","Dừng hình + zoom","Chỉ chi tiết, chú thích",["freeze"]),
]:
    add("camera", id, name, desc, tags)

# ---------------- edit styles
M = dict(tech_calm="7089350919879395330", cin_insp="7303789494348056577", lux="7568408142108395558", future="7691818113675282438",
 buildup="7653898630949324841", corp_min="7112411739844528129", lux_vibes="7418142216009304065", sci_min="7452621871180417050",
 groove="7697204420652271636", trailer="7377864061227485195", lounge="7649709185462634523", techhouse="7682090283571578889",
 insp_build="7449277039726446629", uplift="7274032752411461689", lux_motion="7580040892204943377", piano="7576384523874977809",
 lofi="6817431195425441793", tropical="7190433881336580097", golden="7529524301487523875", aesthetic="7472778192572942353",
 techintro="7452277727128553522", upbeat="7324950185607677954", darktech="7546204308918716467", progress="7449260791260792858",
 futuretech="7618218675740837904", corpdrive="7698975080801765412", cin_corp="7452618711750281226")
WH, WH2, IMP, RIS, MAG, SPK, POP, CLK = "x_6817422597882382338.mp3","x_6974545635760408578.mp3","x_7055113164392531970.mp3","x_6817341614785038338.mp3","x_6995835233664763905.mp3","x_6817133816939808770.mp3","x_6817442514526537730.mp3","x_6817172603304675330.mp3"
def E(id, name, desc, tags, **p):
    dur = round(sum(s[1] for s in p["shots"]), 2)
    add("edit", id, name, desc, tags, dur=dur, **p)

E("minimal_apple","Minimal Apple","Cảnh 3–4s, hoà tan nhẹ, chữ giãn kiểu Apple – máy đẹp, cần cảm giác sang",["sang","nhẹ","preset"],
  shots=[[1,3.2,"push_in_slow"],[5,3.2,"push_in_slow"],[9,3.2,"push_in_slow"],[3,3.4,"pull_out_slow"]],trans="dissolve",td=0.6,grade="apple_crisp",music=M["sci_min"],
  titles=[[0.5,2.8,"tracking_in","Dán skin MacBook"],[9.8,3,"fade_up","Đẹp như chưa dán"]])
E("cinematic_reveal","Cinematic Reveal","Mở bằng thành phẩm slow-mo, letterbox, teal & orange, boom ở drop",["cinematic","reveal","preset"],
  shots=[[3,4,"slow_mo_push"],[1,2.5,"push_in_slow"],[5,2.5],[10,4,"slow_mo_push"]],trans="blur_dissolve",td=0.7,grade="teal_orange",layout=["bars"],music=M["trailer"],
  sfx=[[4.85,"syn_boom.mp3"]],titles=[[0.6,3,"gold_luxury","Lucas Skin"],[9.6,3.2,"fade_up","Đẹp như chưa dán"]])
E("satisfying_process","Satisfying Process","Cận thao tác 1.5–2.5s, punch-in, pop nhẹ – quá trình miết/dán đẹp",["asmr","nhanh","preset"],
  shots=[[2,2,"punch_in"],[6,1.8],[9,2.2,"push_in_slow"],[4,1.6],[7,2.4,"punch_in"],[8,2],[10,2.5,"push_in_slow"]],trans="cut",grade="contrast_pop",music=M["lofi"],
  sfx=[[2.0,"syn_pop.mp3"],[8.0,"syn_pop.mp3"]],titles=[[0.3,2.6,"word_pop","Đã mắt chưa? 😌"]])
E("tech_precision","Tech Precision","Đánh số bước kiểu giải mã, thanh tiến độ, màu tech",["tech","bước","preset"],
  shots=[[1,3.3,"push_in_slow"],[2,3.3,"push_in_slow"],[7,3.3,"push_in_slow"],[10,3.3,"push_in_slow"]],trans="wipe_soft",td=0.5,grade="tech_clean",layout=["progress"],music=M["future"],
  sfxCuts=CLK,titles=[[0.3,3,"scramble","01 · MẶT LƯNG"],[3.6,3,"scramble","02 · MẶT TRÊN"],[6.9,3,"scramble","03 · KÊ TAY"],[10.2,3,"scramble","04 · HOÀN THIỆN"]])
E("asmr_hands","ASMR tay & âm thật","Giữ tiếng thao tác gốc (bản xem trước không có tiếng gốc), nhạc rất nhỏ, gần như không chuyển cảnh",["asmr","nhẹ","preset"],
  shots=[[2,4.3,"static"],[9,4.3,"handheld"],[7,4.3,"static"]],trans="cut",grade="soft_light",music=M["piano"],vol=0.25,
  titles=[[0.4,3,"blur_in","Âm thanh thật 🎧",0.12]])
E("before_after_slider","Trước → Sau (thanh kéo)","Thanh kéo so sánh máy trần và thành phẩm",["before-after","preset"],
  shots=[[3,6.5,"slow_mo_static"],[1,6.5,"slow_mo_push"]],trans="dissolve",td=0.6,grade="vivid",layout=["slider"],before=6,music=M["lux_vibes"],
  titles=[[0.4,3.2,"two_tone","Trước & sau khi dán ✨",0.1]])
E("fast_transformation","Biến hình tốc độ","~1s/cảnh, tua nhẹ 1.3x, lia nhanh + whoosh – video dài, năng lượng cao",["nhanh","năng lượng","preset"],
  shots=[[i%10+1,0.94,"push_in_slow",1.3] for i in range(14)],trans="whip_pan",td=0.25,grade="vivid",music=M["techhouse"],sfx=[[0,"syn_subdrop.mp3"]],
  titles=[[0.2,2.6,"zoom_settle","Biến hình 18 phút ⚡"]])
E("pov_story","POV kể chuyện","Chữ gõ kiểu POV, cầm tay, màu ấm",["kể chuyện","vlog","preset"],
  shots=[[6,4.3,"handheld"],[2,4.3,"handheld"],[3,4.3,"handheld"]],trans="cut",grade="warm_golden",music=M["golden"],
  sfx=[[0.4,"syn_typing.mp3"]],titles=[[0.3,4.2,"typewriter","POV: mang máy đến Lucas dán full ✨"]])
E("step_tutorial","Hướng dẫn từng bước","Mỗi bước giữ lâu để đọc, nhãn hộp + pop",["bước","hướng dẫn","preset"],
  shots=[[1,4.3,"push_in_slow"],[7,4.3,"push_in_slow"],[10,4.3,"push_in_slow"]],trans="dissolve",td=0.5,grade="bright_airy",layout=["progress"],music=M["corp_min"],
  sfx=[[0.3,"syn_pop.mp3"],[4.6,"syn_pop.mp3"],[8.9,"syn_pop.mp3"]],
  titles=[[0.3,3.8,"box_pop","1 · Vệ sinh mặt máy"],[4.6,3.8,"box_pop","2 · Dán & miết mép"],[8.9,3.8,"box_pop","3 · Kiểm tra từng góc"]])
E("peel_reveal","Bóc & Reveal","Mở bằng khoảnh khắc bóc–dán, kết reveal slow-mo + magic",["reveal","preset"],
  shots=[[7,2.6,"punch_in"],[2,2.4],[6,2.4],[10,5,"slow_mo_push"]],trans=["cut","cut","zoom_in"],td=0.5,grade="contrast_pop",music=M["buildup"],
  sfx=[[7.2,MAG]],titles=[[0.3,2.4,"mask_reveal","Bóc – dán – hoàn hảo ✨"],[8.2,3.6,"shine_sweep","Như máy mới"]])
E("problem_fix","Vấn đề → Giải pháp","Mở bằng máy trần + câu hỏi gây sốc, lia nhanh qua các bước, chốt thành phẩm",["bán hàng","hook","preset"],
  shots=[[6,3,"impact_shake"],[2,2.6],[9,2.6],[3,4.2,"slow_mo_push"]],trans=["cut","whip_pan","whip_pan"],td=0.35,grade="classic_chrome",music=M["insp_build"],
  sfx=[[0.2,IMP]],sfxCuts=WH,titles=[[0.3,2.6,"stamp","MacBook để trần? 😱"],[8.6,3.6,"two_tone","Dán ngay – yên tâm dùng"]])
E("loop_replay","Vòng lặp xem lại","Khung cuối nối khung đầu → video tự lặp, tăng lượt xem lại",["loop","preset"],
  shots=[[3,3.2],[5,3],[9,3],[3,3.2,"static",1,0.2]],trans="cut",grade="vivid",music=M["upbeat"],titles=[[0.3,2.6,"fade_up","Xem lại lần nữa? 🔁"]])
E("signature_benefit","Nhãn lợi ích (Signature)","Tiêu đề 2 màu + nhãn lợi ích sáng/tối xen kẽ + Follow",["nhà Lucas","bán hàng","preset"],
  shots=[[1,3.3,"push_in_slow"],[2,3.3,"punch_in"],[7,3.3,"push_in_slow"],[10,3.3,"slow_mo_push"]],trans="dissolve",td=0.5,grade="contrast_pop",music=M["tech_calm"],
  titles=[[0.3,3,"two_tone","Skin cùng màu máy"],[3.6,2.8,"glass_plate","Chống trầy mặt đáy"],[6.9,2.8,"box_pop","Ôm khít từng mép"],[10.2,3,"two_tone","Follow Lucas ngay 🔔"]])
E("match_cut_flow","Cắt khớp chuyển động","Không hiệu ứng giữa bước, zoom khớp khi tay lướt qua",["match cut","preset"],
  shots=[[1,2.7,"push_in_slow"],[4,2.7,"push_in_slow"],[7,2.7,"push_in_slow"],[9,2.7,"push_in_slow"],[3,2.7,"push_in_slow"]],trans="match_zoom",td=0.5,grade="apple_crisp",music=M["groove"])
E("beat_sync_flash","Khớp beat + chớp","Cắt mỗi 2 beat, chớp trắng nhẹ + zoom phập",["beat","năng lượng"],
  shots=[[i%10+1,1.0,"beat_pulse"] for i in range(13)],trans="cut",layout=["flash"],grade="contrast_pop",music=M["upbeat"],
  titles=[[0.2,2.4,"karaoke","Nhanh – gọn – đẹp"]])
E("speed_ramp","Speed ramp","Tua nhanh 2x rồi chậm 0.45x trong cùng cảnh, whoosh ở điểm hãm",["speed ramp","năng lượng"],
  shots=[[4,1.5,"static",2,0.2],[4,2.9,"push_in_slow",0.45,3.2],[9,1.4,"static",2,0.2],[9,2.9,"push_in_slow",0.45,3.0],[1,1.4,"static",2,0.2],[1,2.9,"push_in_slow",0.45,3.0]],
  trans="cut",td=0.1,grade="dramatic_hdr",music=M["trailer"],sfx=[[1.3,WH],[5.6,WH],[9.7,WH]])
E("cinematic_film","Điện ảnh (film grain)","Letterbox + grain + màu phim matte, dissolve dài",["cinematic","film"],
  shots=[[3,3.6,"push_in_slow"],[1,3.6,"drift_diag"],[9,3.6,"push_in_slow"],[5,3.6,"pull_out_slow"]],trans="dissolve",td=0.9,grade="matte_film",layout=["bars","grain"],music=M["cin_insp"],
  titles=[[1,3.2,"gold_luxury","Lucas Studio"]])
E("split_compare","Chia đôi trước/sau","Nửa trên máy trần, nửa dưới quá trình dán",["before-after","so sánh"],
  shots=[[2,4.3,"push_in_slow"],[7,4.3,"push_in_slow"],[3,4.3,"push_in_slow"]],trans="dissolve",td=0.5,layout=["split"],before=6,grade="vivid",music=M["corp_min"],accent="#ffb02e",
  titles=[[0.4,3,"box_pop","TRƯỚC",0.04],[0.4,3,"box_pop","SAU",0.54]])
E("framed_story","Khung bo góc","Video trong khung bo góc trên nền mờ, thanh tên",["sang","khung"],
  shots=[[1,3.3,"push_in_slow"],[5,3.3,"push_in_slow"],[9,3.3,"push_in_slow"],[3,3.3,"pull_out_slow"]],trans="dissolve",td=0.6,layout=["frame"],grade="soft_light",music=M["lounge"],
  titles=[[1,4.5,"lower_third","Skin MacBook Air M3"]])
E("kinetic_typography","Chữ chuyển động","Chữ dẫn dắt, mỗi 2.5s một cụm, pop ở mỗi cắt",["chữ","năng lượng"],
  shots=[[1,2.6,"push_in_slow"],[4,2.6,"punch_in"],[7,2.6,"push_in_slow"],[2,2.6,"punch_in"],[10,2.6,"push_in_slow"]],trans="cut",grade="moody_dark",music=M["groove"],sfxCuts=POP,
  titles=[[0.2,2.4,"word_pop","Bảo vệ"],[2.7,2.4,"zoom_settle","Giữ màu"],[5.3,2.4,"stamp","Không keo"],[7.9,2.4,"flip3d","Tháo lắp dễ"],[10.5,2.4,"two_tone","Lucas Skin"]])
E("glitch_tech","Glitch công nghệ","Chuyển cảnh glitch + chữ RGB + màu cyberpunk",["tech","mạnh"],
  shots=[[1,2.6],[4,2.6,"punch_in"],[7,2.6],[9,2.6,"punch_in"],[3,2.6]],trans="glitch",td=0.35,grade="cyberpunk",music=M["darktech"],sfxCuts="syn_glitch.mp3",
  titles=[[0.3,3,"glitch_rgb","TECH SKIN 2026"]])
E("luxury_slow","Luxury chậm","Slow-mo 0.5x, chữ vàng, hoà tan mơ màng",["luxury","sang","chậm"],
  shots=[[3,4.4,"slow_mo_push"],[1,4.4,"slow_mo_push"],[10,4.4,"slow_mo_push"]],trans="dreamy",td=1.0,grade="luxury_gold",music=M["lux_motion"],
  titles=[[0.6,3.4,"gold_luxury","Sang từng chi tiết"],[9.4,3.4,"blur_in","Lucas"]])
E("handheld_vlog","Vlog cầm tay","Phụ đề từng từ, máy cầm tay, màu Kodak ấm",["vlog","phụ đề"],
  shots=[[6,4.3,"handheld"],[2,4.3,"handheld"],[3,4.3,"handheld"]],trans="cut",grade="kodak_warm",music=M["tropical"],vol=0.5,
  titles=[[0.3,4,"caption_pop","Hôm nay dán skin cho em Air nè"],[4.6,4,"caption_pop","Màu này hợp quá trời"],[8.9,4,"caption_pop","Ai muốn dán giống không?"]])
E("retro_vhs","Retro VHS","Màu VHS, chữ REC gõ, rung khi cắt",["retro"],
  shots=[[1,3.2,"handheld"],[5,3.2,"handheld"],[9,3.2,"handheld"],[3,3.2,"handheld"]],trans="shake_cut",td=0.3,grade="vhs_retro",music=M["lofi"],
  titles=[[0.2,12.4,"typewriter","REC ● 04.11.2026",0.05]])
E("top3_list","Top 3 lý do","Danh sách đếm lý do, đẩy dọc, tick ở mỗi mục",["danh sách","bán hàng"],
  shots=[[6,3.3,"push_in_slow"],[2,3.3,"punch_in"],[7,3.3,"push_in_slow"],[10,3.3,"slow_mo_push"]],trans="push_up",td=0.4,grade="contrast_pop",music=M["future"],
  sfx=[[3.3,"syn_tick.mp3"],[6.6,"syn_tick.mp3"],[9.9,"syn_tick.mp3"]],
  titles=[[0.2,3,"two_tone","3 lý do nên dán skin"],[3.5,3,"box_pop","1 · Chống trầy xước"],[6.8,3,"box_pop","2 · Giữ giá khi bán lại"],[10.1,3,"box_pop","3 · Đổi màu cực chất"]])
E("product_spotlight","Rọi sản phẩm","Quay quanh 3D, rọi đèn, lấp lánh – khoe máy",["sản phẩm","sang"],
  shots=[[3,4.3,"orbit"],[1,4.3,"parallax_tilt"],[9,4.3,"orbit"]],trans="glow_flash",td=0.6,grade="dramatic_hdr",music=M["cin_corp"],
  sfx=[[0.5,"syn_sparkle.mp3"]],titles=[[0.5,3.8,"spotlight","MacBook Air · Midnight"]])
E("crash_zoom_meme","Crash zoom + impact","Zoom giật + boom + chữ đóng dấu – hook mạnh",["hook","mạnh"],
  shots=[[6,3,"crash_zoom"],[2,2.5,"impact_shake"],[9,3,"crash_zoom"],[3,3,"spring_zoom"]],trans="cut",grade="vivid",music=M["techintro"],
  sfx=[[2.1,"syn_boom.mp3"],[7.8,"syn_boom.mp3"]],titles=[[2.4,3,"stamp","Đỉnh thật sự"]])
E("documentary_clean","Phóng sự gọn","Lia chậm Ken Burns, thanh tên, màu trung tính",["thông tin"],
  shots=[[1,4.3,"ken_burns_lr"],[5,4.3,"ken_burns_rl"],[9,4.3,"pan_up"]],trans="dissolve",td=0.7,grade="classic_chrome",music=M["progress"],
  titles=[[0.8,4.5,"lower_third","Kỹ thuật viên Lucas"]])
E("light_leak_dreamy","Dịu dàng rò sáng","Rò sáng ấm, màu pastel, chữ lấy nét",["aesthetic","nhẹ"],
  shots=[[3,3.9,"float"],[1,3.9,"breathing"],[10,3.9,"slow_mo_push"]],trans="light_leak",td=1.0,grade="pastel",music=M["aesthetic"],
  titles=[[0.6,3.6,"blur_in","Một chút dịu dàng 🌸"]])
E("hook_triple_flash","Hook + 3 cảnh chớp (intro nhà Lucas)","Cảnh hook + 3 cảnh chớp ~1.2s rải khắp quá trình, whoosh vào thân bài",["nhà Lucas","intro","hook"],
  shots=[[3,2.4,"push_in_slow"],[2,1.2],[7,1.2],[10,1.2],[5,3.4,"push_in_slow"],[9,3.2,"push_in_slow"]],trans=["cut","cut","cut","blur_dissolve","dissolve"],td=0.6,grade="contrast_pop",music=M["insp_build"],
  sfx=[[5.75,WH]],titles=[[0.3,2.2,"shine_sweep","Dán skin MacBook"],[6.3,3,"two_tone","Bước 1 · Mặt lưng"]])
E("neon_night","Đêm neon","Chữ neon, màu đêm tím, loé sáng mềm",["tech","tối"],
  shots=[[1,3.2,"breathing"],[4,3.2,"push_in_slow"],[7,3.2,"breathing"],[9,3.2,"push_in_slow"]],trans="glow_flash",td=0.5,grade="neon_night",music=M["futuretech"],
  titles=[[0.4,3.2,"neon_glow","LUCAS SKIN"]])
E("apple_keynote","Keynote Apple","Trượt thu nhỏ kiểu keynote, chữ chrome, màu tech sạch",["sang","apple"],
  shots=[[1,3.2,"push_in_slow"],[5,3.2,"push_in_slow"],[9,3.2,"push_in_slow"],[3,3.2,"pull_out_slow"]],trans="apple_slide",td=0.7,grade="tech_clean",music=M["corpdrive"],
  titles=[[0.4,3,"chrome_metal","Pro. Bảo vệ."],[9.9,2.8,"mask_reveal","Lucas Skin"]])

# ================= second half of the library (more.tsx) =================
# ---------------- text: new animations
for id, name, desc, tags, p in [
 ("drop_blur","Rơi xuống từ mờ","Tiêu đề mở cảnh",["nhẹ"],{}),
 ("slide_up_words","Trượt lên từng từ","Phụ đề, nhãn bước",["nhẹ","phổ biến"],{}),
 ("slide_right","Trượt từ phải","Đối xứng với trượt trái",["bước"],{}),
 ("zoom_words","Thu từng từ về","Hook từng nhịp",["hook"],{}),
 ("elastic","Bật đàn hồi","Vui, năng lượng",["vui"],{}),
 ("swing","Đung đưa bản lề","Bảng hiệu treo",["vui"],{}),
 ("skew_in","Nghiêng lao vào","Thể thao, tốc độ",["năng lượng"],{}),
 ("letter_random","Ký tự hiện ngẫu nhiên","Bí ẩn, tinh tế",["tinh tế"],{}),
 ("letter_drop","Ký tự rơi nảy","Vui, trẻ",["vui"],{}),
 ("letter_spin","Ký tự xoay 3D","Tech, 3D",["3d"],{}),
 ("blur_words","Từng từ lấy nét","Slogan chậm rãi",["sang"],{}),
 ("scatter","Mảnh ghép tụ lại","Logo, reveal",["reveal"],{"text1":"LUCAS SKIN"}),
 ("wipe_bar","Quét có vạch dẫn","Tiêu đề tech",["tech"],{}),
 ("diag_reveal","Lộ chéo","Năng động",["vừa"],{}),
 ("circle_reveal","Lộ vòng tròn","Tập trung",["vừa"],{}),
 ("shutter","Hai nửa ghép lại","Tiêu đề điện ảnh",["cinematic"],{}),
 ("pulse_beat","Đập theo beat","Theo nhịp nhạc",["beat"],{}),
 ("jitter","Rung tay","Vlog, ồn ào",["vlog"],{}),
 ("flicker_in","Nhấp nháy bật lên","Phim cũ, neon",["retro"],{}),
 ("rainbow","Cầu vồng chảy","Vui, trẻ",["trẻ"],{}),
 ("glow_breathe","Phát sáng thở","Đêm, tech",["neon"],{}),
 ("box_wipe","Hộp quét lộ chữ","Kinetic kiểu agency",["kinetic"],{}),
 ("brackets","Ngoặc mở ra","Tech, ghi chú",["tech"],{"text1":"Skin MacBook","text2":"Màn từ tính"}),
 ("slot_roll","Quay số từng từ","Bất ngờ, reveal",["vui"],{}),
 ("typewriter_box","Terminal gõ lệnh","Tech, code",["tech","code"],{"text1":"install skin --macbook","text2":"done ✓ 18 phút"}),
 ("handwrite","Viết tay hiện dần","Chữ ký, cảm xúc",["viết tay"],{"text1":"Lucas Skin","text2":"Cảm ơn bạn","font":"dancing_script"}),
 ("echo_trail","Vệt bóng kéo","Kinetic, nhịp nhanh",["kinetic"],{}),
 ("depth_3d","Khối 3D","Poster, retro",["3d","retro"],{"text1":"SALE 20%","text2":"Dán ngay"}),
 ("outline_stack","Viền xếp tầng","Kinetic, thời trang",["kinetic"],{}),
 ("news_ticker","Băng tin chạy","Thông báo, khuyến mãi",["thông tin"],{"text1":"Giảm 20% skin MacBook tuần này","text2":"Dán tại Lucas – xong trong 18 phút"}),
 ("sticker","Sticker viền trắng","Vui, mạng xã hội",["vui","mxh"],{"text1":"Xinh xỉu","text2":"Hợp màu máy"}),
 ("bubble","Bong bóng thoại","Lời thoại, hỏi đáp",["vui"],{"text1":"Dán có bọt khí không?","text2":"Không hề nha!"}),
 ("hashtag","Hashtag bật ra","Mạng xã hội",["mxh"],{"text1":"skin macbook lucas","text2":"dán đẹp không keo"}),
 ("badge_circle","Huy hiệu tròn","Giá, khuyến mãi",["sale"],{"text1":"−20%","text2":"Bảo hành 1 năm"}),
 ("underline_slide","Gạch trên rồi chữ","Tiêu đề tối giản",["tối giản"],{}),
 ("gradient_wipe","Quét gradient","Reveal sang",["sang"],{}),
]:
    add("text", id, name, desc, tags, **p)

# ---------------- text: presets = animation × look × font
for id, name, desc, tags, anim, look, font, extra in [
 ("p_hook_yellow","Hook vàng viền đen","Kiểu TikTok viral: Anton vàng viền đen bật từng từ",["preset","hook","tiktok"],"word_pop","yellow_stroke","anton",{"text1":"ĐỪNG ĐỂ MÁY TRẦN!"}),
 ("p_hook_white","Hook trắng viền đen","Chữ hẹp cao, thu từ lớn về",["preset","hook"],"zoom_settle","white_stroke","league_gothic",{"text1":"MACBOOK MỚI TINH"}),
 ("p_label_white_box","Nhãn hộp trắng","Trượt lên trong hộp trắng – rõ trên mọi nền",["preset","nhãn"],"slide_up_words","black_on_white","inter",{}),
 ("p_label_black_box","Nhãn hộp đen","Hộp đen tối giản",["preset","nhãn"],"fade_up","white_on_black","be_vietnam_pro",{}),
 ("p_pill_accent","Viên nhãn màu nhấn","Bật đàn hồi trong viên bo tròn",["preset","nhãn","nhà Lucas"],"elastic","accent_box","plus_jakarta_sans",{"text1":"Chống trầy 100%","text2":"Không để lại keo"}),
 ("p_gold_serif","Serif vàng sang","Playfair vàng lấy nét chậm",["preset","luxury"],"blur_in","gold","playfair_display",{"text1":"Đẳng cấp từng chi tiết","text2":"Lucas Skin"}),
 ("p_lux_bodoni","Bodoni thời trang","Giãn chữ khép lại, kiểu tạp chí thời trang",["preset","luxury"],"tracking_in","gold","libre_bodoni",{"text1":"LUCAS","text2":"Skin MacBook"}),
 ("p_neon_cyan","Neon xanh tech","Nhấp nháy bật lên, font tech",["preset","tech","neon"],"flicker_in","neon_cyan","tektur",{"text1":"TECH SKIN","text2":"Màn từ tính"}),
 ("p_neon_pink","Neon hồng","Đập theo beat, rộng, hồng neon",["preset","neon"],"pulse_beat","neon_pink","unbounded",{"text1":"NIGHT MODE","text2":"Skin Midnight"}),
 ("p_outline_kinetic","Chữ rỗng kinetic","Viền trắng trượt lên từng từ",["preset","kinetic"],"slide_up_words","outline","anton",{"text1":"BẢO VỆ TUYỆT ĐỐI"}),
 ("p_hard_shadow","Bóng cứng vui nhộn","Rơi nảy, bóng đổ cứng",["preset","vui"],"bounce_drop","hard_shadow","paytone_one",{}),
 ("p_pastel_cute","Pastel dễ thương","Sóng chữ hồng pastel, font tròn",["preset","dễ thương"],"wave","pastel","comfortaa",{"text1":"Xinh như mới","text2":"Màu hồng Blush"}),
 ("p_mint_fresh","Bạc hà tươi","Ký tự rơi nảy, xanh bạc hà",["preset","tươi"],"letter_drop","mint","quicksand",{}),
 ("p_breaking_red","Tin nóng đỏ","Nghiêng lao vào trong hộp đỏ",["preset","khuyến mãi"],"skew_in","red_alert","oswald",{"text1":"GIẢM 20% HÔM NAY","text2":"CHỈ 3 NGÀY"}),
 ("p_glass_label","Nhãn kính mờ","Kính mờ + Manrope",["preset","sang"],"fade_up","glass","manrope",{"text1":"Giữ nguyên màu máy","text2":"Tháo không để keo"}),
 ("p_thin_elegant","Mảnh thanh lịch","Ký tự trồi lên, serif mảnh",["preset","luxury"],"char_rise","thin","cormorant_garamond",{"text1":"Tinh tế trong từng góc"}),
 ("p_script_gold","Script vàng","Great Vibes vàng lấy nét từng từ",["preset","luxury","script"],"blur_words","gold","great_vibes",{"text1":"Lucas Skin","text2":"Made with love"}),
 ("p_mono_terminal","Mono kỹ thuật","Gõ chữ trong hộp đen, font code",["preset","tech"],"typewriter","white_on_black","jetbrains_mono",{"text1":"Model: MacBook Air M3","text2":"Skin: Midnight Matte"}),
 ("p_sport_italic","Thể thao nghiêng","Trượt nhanh, viền trắng, condensed",["preset","năng lượng"],"slide_left","white_stroke","barlow_condensed",{"text1":"NHANH – GỌN – ĐẸP"}),
 ("p_tech_spec","Thông số kỹ thuật","Hộp đen + Space Mono",["preset","tech"],"slide_up_words","white_on_black","space_mono",{"text1":"Dày 0.2mm · Chống xước","text2":"Từ tính · Tháo lắp 1 giây"}),
 ("p_minimal_apple","Tối giản Apple","Lộ từ mép cắt, Inter Tight",["preset","apple","tối giản"],"mask_reveal","white","inter_tight",{"text1":"Pro. Bảo vệ. Đẹp.","text2":"Skin MacBook"}),
 ("p_bold_poster","Poster siêu đậm","Ký tự xoay 3D, Dela Gothic",["preset","poster"],"letter_spin","hard_shadow","dela_gothic_one",{"text1":"ĐỈNH CAO"}),
 ("p_handnote","Ghi chú viết tay","Patrick Hand, mờ dâng",["preset","viết tay"],"fade_up","white","patrick_hand",{"text1":"Nhớ lau sạch trước khi dán nha","text2":"Miết từ giữa ra mép"}),
 ("p_round_fun","Chữ tròn vui","Grandstander viền đen bật đàn hồi",["preset","vui"],"elastic","white_stroke","grandstander",{"text1":"Yêu quá đi!","text2":"Đẹp xuất sắc"}),
 ("p_editorial","Tạp chí","Fraunces trượt lên từng từ",["preset","tạp chí"],"slide_up_words","white","fraunces",{"text1":"Câu chuyện của một chiếc MacBook"}),
 ("p_y2k","Y2K","Chữ rỗng Bungee, neon hồng hiện ngẫu nhiên",["preset","y2k"],"letter_random","neon_pink","bungee_outline",{"text1":"Y2K SKIN"}),
 ("p_luxury_caps","Chữ hoa sang","Cormorant Unicase giãn chữ",["preset","luxury"],"tracking_in","white","cormorant_unicase",{"text1":"Lucas Atelier"}),
 ("p_tiktok_native","Chữ TikTok gốc","TikTok Sans hộp trắng trượt lên",["preset","tiktok"],"slide_up_words","black_on_white","tiktok_sans",{"text1":"Mình dán skin cho MacBook nè","text2":"Kết quả bất ngờ lắm"}),
]:
    add("text", id, name, desc, tags, anim=anim, look=look, font=font, **extra)

# ---------------- transitions (more.tsx)
for id, name, desc, tags, td in [
 ("cross_zoom","Zoom chéo","Zoom xuyên mềm, hiện đại",["vừa"],0.6),
 ("slide_fade_left","Trượt mờ nhẹ","Trượt ngắn + mờ – rất êm",["nhẹ","nhà Lucas"],0.6),
 ("blur_slide_up","Trượt lên nhoè","Cuộn mềm lên",["nhẹ"],0.6),
 ("slide_right","Trượt phủ từ trái","Ngược hướng trượt phủ",["vừa"],0.5),
 ("slide_down","Trượt phủ xuống","Rơi từ trên",["vừa"],0.5),
 ("push_right","Đẩy sang phải","Đẩy ngược hướng",["vừa"],0.5),
 ("push_down","Đẩy xuống","Đẩy dọc xuống",["vừa"],0.5),
 ("whip_right","Lia nhanh sang phải","Năng lượng cao",["mạnh"],0.35),
 ("whip_up","Lia nhanh lên","Năng lượng cao",["mạnh"],0.35),
 ("slide_bounce","Trượt nảy","Trượt có nảy, vui",["vui"],0.6),
 ("slide_scale_up","Thẻ trồi lên","Cảnh mới trồi lên như thẻ app",["sang","app"],0.6),
 ("parallax_slide","Trượt parallax","Hai lớp trượt lệch tốc độ",["sang"],0.6),
 ("card_stack","Chồng thẻ","Cảnh cũ lùi sau, cảnh mới phủ lên",["sang","app"],0.7),
 ("carousel","Băng chuyền","Thu nhỏ rồi trượt như carousel",["app"],0.8),
 ("swipe_up_scale","Vuốt lên (feed)","Như vuốt video tiếp theo",["tiktok"],0.5),
 ("wipe_rtl","Quét phải → trái","Quét cứng ngược",["vừa"],0.5),
 ("wipe_down","Quét xuống","Quét cứng dọc",["vừa"],0.5),
 ("wipe_up","Quét lên","Quét cứng dọc lên",["vừa"],0.5),
 ("wipe_soft_up","Quét mềm lên","Biên mờ, dọc",["nhẹ"],0.6),
 ("wipe_soft_down","Quét mềm xuống","Biên mờ, dọc",["nhẹ"],0.6),
 ("wipe_soft_rtl","Quét mềm ngược","Biên mờ, phải → trái",["nhẹ"],0.6),
 ("wipe_diag_tr","Quét chéo ngược","Chéo từ phải",["vừa"],0.5),
 ("stripes_wipe","Sọc chéo","Trang trí, năng động",["vừa"],0.6),
 ("blinds_horizontal","Rèm ngang","Rèm sáo nằm ngang",["vừa"],0.6),
 ("dots_reveal","Chấm tròn lan","Lưới chấm lớn dần",["vui"],0.7),
 ("iris_diamond","Mở hình thoi","Hình học",["vừa"],0.6),
 ("iris_star","Mở ngôi sao","Vui, khen",["vui"],0.7),
 ("iris_hexagon","Mở lục giác","Tech, tổ ong",["tech"],0.6),
 ("iris_triangle","Mở tam giác","Hình học",["vừa"],0.6),
 ("iris_plus","Mở dấu cộng","Hình học",["vừa"],0.6),
 ("iris_corner","Mở từ góc","Lan từ góc dưới",["vừa"],0.6),
 ("iris_point","Mở từ điểm","Lan từ chi tiết",["vừa"],0.6),
 ("clock_wipe_ccw","Quét đồng hồ ngược","Ngược chiều kim",["vừa"],0.7),
 ("radial_top","Quạt từ trên","Xoè từ mép trên",["vừa"],0.7),
 ("barn_door_h","Mở cửa ngang","Mở từ giữa ra trên/dưới",["vừa","cinematic"],0.6),
 ("split_diagonal","Tách chéo","Hai tam giác mở ra",["vừa"],0.6),
 ("zoom_in_rotate","Zoom xoay vào","Mạnh, vui",["mạnh"],0.5),
 ("zoom_out_rotate","Zoom xoay ra","Mạnh",["mạnh"],0.5),
 ("zoom_through","Xuyên qua cảnh","Lao xuyên vào cảnh mới",["mạnh"],0.6),
 ("zoom_spin","Zoom xoáy","Xoáy + nhoè",["mạnh"],0.6),
 ("spin_ccw","Xoay ngược","Xoay ngược chiều",["mạnh"],0.5),
 ("flash_dissolve","Hoà tan loé sáng","Sáng bừng khi đổi",["nhẹ"],0.6),
 ("desat_dissolve","Hoà tan mất màu","Ký ức → hiện tại",["cinematic"],0.8),
 ("hue_dissolve","Hoà tan đổi màu","Ảo giác, vui",["vui"],0.7),
 ("dissolve_long","Hoà tan dài","1.2s rất chậm, cảm xúc",["nhẹ","sang"],1.2),
 ("dip_gold","Nhúng vàng","Luxury",["luxury"],0.7),
 ("dip_blur","Nhúng mờ","Mờ hẳn rồi rõ lại",["nhẹ"],0.8),
 ("flip_vertical","Lật dọc 3D","Lật lên xuống",["3d"],0.6),
 ("cube_vertical","Khối dọc","Lập phương xoay dọc",["3d"],0.7),
 ("door_open","Mở cửa","Cảnh cũ mở ra như cánh cửa",["3d"],0.8),
 ("page_turn","Lật trang","Như lật sách",["3d"],0.8),
 ("fold_down","Gập xuống","Gập như giấy",["3d"],0.7),
 ("swing_in","Đu vào","Cảnh mới đu từ trên",["vui","3d"],0.7),
 ("stretch_h","Kéo giãn ngang","Nhanh, kéo giãn",["mạnh"],0.4),
 ("squeeze_v","Ép dọc","Nhanh, ép",["mạnh"],0.4),
 ("smear","Vệt nhoè ngang","Nhoè chuyển động",["vừa"],0.5),
 ("glitch_soft","Glitch nhẹ","Lệch nhẹ, dùng được cho tech sang",["tech","vừa"],0.35),
 ("earthquake","Động đất","Rung rất mạnh",["mạnh"],0.4),
 ("shake_zoom","Rung + zoom","Đập beat mạnh",["mạnh","beat"],0.35),
 ("lens_flare","Loé ống kính","Vệt sáng chéo",["cinematic"],0.8),
 ("light_sweep","Vệt sáng quét","Dải sáng trắng quét ngang",["vừa"],0.6),
 ("sunburst","Tia nắng","Tia sáng xoay",["vui"],0.8),
 ("bloom_dissolve","Hoà tan bloom","Sáng mờ mơ màng",["nhẹ","aesthetic"],0.8),
 ("film_flash","Chớp phim","Chớp sáng phim cũ",["retro"],0.6),
 ("ink_bleed","Loang mực","Lan tròn biên mềm",["nhẹ","aesthetic"],0.8),
]:
    add("transition", id, name, desc, tags, td=td)

# ---------------- camera (more.tsx)
for id, name, desc, tags in [
 ("push_in_fast","Đẩy vào nhanh","Đẩy vào dứt khoát",["vừa"]),
 ("push_in_medium","Đẩy vào vừa","Đẩy vào rõ hơn mặc định",["nhẹ"]),
 ("push_in_extreme","Đẩy vào cực mạnh","Lao vào chi tiết",["mạnh"]),
 ("pull_out_fast","Kéo ra nhanh","Lùi ra dứt khoát",["vừa"]),
 ("pull_out_medium","Kéo ra vừa","Lùi ra rõ",["nhẹ"]),
 ("pan_left_fast","Lia trái nhanh","Lia ngang nhanh",["vừa"]),
 ("pan_right_fast","Lia phải nhanh","Lia ngang nhanh",["vừa"]),
 ("pan_up_fast","Lia lên nhanh","Lia dọc nhanh",["vừa"]),
 ("pan_down_fast","Lia xuống nhanh","Lia dọc nhanh",["vừa"]),
 ("drift_diag_tr","Trôi chéo lên phải","Trôi tự nhiên",["nhẹ"]),
 ("drift_diag_bl","Trôi chéo xuống trái","Trôi tự nhiên",["nhẹ"]),
 ("drift_diag_br","Trôi chéo lên trái","Trôi tự nhiên",["nhẹ"]),
 ("zoom_to_tl","Đẩy vào góc trên trái","Nhấn chi tiết góc",["chi tiết"]),
 ("zoom_to_tc","Đẩy vào giữa trên","Nhấn chi tiết trên",["chi tiết"]),
 ("zoom_to_tr","Đẩy vào góc trên phải","Nhấn chi tiết góc",["chi tiết"]),
 ("zoom_to_ml","Đẩy vào giữa trái","Nhấn chi tiết trái",["chi tiết"]),
 ("zoom_to_mr","Đẩy vào giữa phải","Nhấn chi tiết phải",["chi tiết"]),
 ("zoom_to_bl","Đẩy vào góc dưới trái","Nhấn chi tiết góc",["chi tiết"]),
 ("zoom_to_bc","Đẩy vào giữa dưới","Nhấn thao tác tay",["chi tiết"]),
 ("zoom_to_br","Đẩy vào góc dưới phải","Nhấn chi tiết góc",["chi tiết"]),
 ("rotate_cw_slow","Xoay phải chậm","Bay nhẹ",["nhẹ"]),
 ("rotate_ccw_slow","Xoay trái chậm","Bay nhẹ",["nhẹ"]),
 ("spin_360","Xoay 360°","Xoay trọn vòng – vui",["mạnh"]),
 ("tilt_left","Nghiêng trái","Bẻ khung cá tính",["vừa"]),
 ("tilt_right","Nghiêng phải","Bẻ khung cá tính",["vừa"]),
 ("shake_light","Rung nhẹ","Sống động nhẹ",["nhẹ"]),
 ("shake_medium","Rung vừa","Căng thẳng",["vừa"]),
 ("earthquake","Động đất","Rung cực mạnh",["mạnh"]),
 ("vibration","Rung máy","Rung tần số cao",["vừa"]),
 ("heartbeat_zoom","Nhịp tim","Phập 2 nhịp mỗi giây",["beat"]),
 ("beat_pulse_fast","Phập beat nhanh","Mỗi 1/4 giây",["beat"]),
 ("beat_pulse_slow","Phập beat chậm","Mỗi 1 giây",["beat"]),
 ("beat_shake","Rung theo beat","Rung mỗi nhịp",["beat","mạnh"]),
 ("zoom_steps_out","Zoom bậc lùi","3 nấc lùi theo beat",["beat"]),
 ("bounce_zoom_out","Zoom nảy lùi","Nảy lùi theo nhịp",["beat"]),
 ("elastic_in","Vào cảnh đàn hồi","Zoom lò xo nhẹ",["vừa"]),
 ("slow_mo_quarter","Slow-mo 0.25x","Siêu chậm",["slow-mo"]),
 ("slow_mo_075","Slow-mo 0.75x","Chậm nhẹ, tự nhiên",["slow-mo","nhẹ"]),
 ("slow_mo_pull","Slow-mo + kéo ra","Outro chậm",["slow-mo"]),
 ("slow_mo_pan","Slow-mo + lia","Khoe sản phẩm",["slow-mo","sang"]),
 ("fast_15","Tua 1.5x","Tua nhẹ",["tua"]),
 ("fast_25","Tua 2.5x","Tua nhanh",["tua"]),
 ("freeze_end","Dừng hình cuối","Dừng ở 70% + zoom",["freeze"]),
 ("freeze_bw","Dừng hình đen trắng","Dừng + mất màu – chú thích",["freeze"]),
 ("orbit_reverse","Quay quanh ngược","Khoe sản phẩm",["3d","sang"]),
 ("tilt_3d_down","Nghiêng phối cảnh xuống","3D nhẹ",["3d"]),
 ("swing_3d","Đu đưa 3D","Lắc trái phải 3D",["3d"]),
 ("perspective_push","Đẩy phối cảnh","Vừa đẩy vừa nắn 3D",["3d","sang"]),
 ("vertigo","Vertigo","Méo phối cảnh nhẹ",["cinematic"]),
 ("focus_in","Lấy nét mở cảnh","Mờ → rõ",["cinematic"]),
 ("focus_out_end","Mất nét kết cảnh","Rõ → mờ",["cinematic"]),
 ("dreamy_blur","Mơ màng","Nhoè nhẹ dao động",["aesthetic"]),
 ("whip_in_right","Lia vào từ trái","Vào cảnh có motion blur",["mạnh"]),
 ("whip_in_up","Lia vào từ dưới","Vào cảnh có motion blur",["mạnh"]),
 ("whip_in_down","Lia vào từ trên","Vào cảnh có motion blur",["mạnh"]),
 ("whip_out_end","Lia ra cuối cảnh","Rời cảnh có motion blur",["mạnh"]),
 ("crash_zoom_mid","Crash zoom giữa","Giật zoom giữa cảnh",["mạnh"]),
 ("crash_zoom_out","Crash zoom lùi","Giật lùi giữa cảnh",["mạnh"]),
 ("handheld_heavy","Cầm tay mạnh","Run tay rõ, vlog đường phố",["vlog"]),
 ("handheld_subtle","Cầm tay rất nhẹ","Sống động tinh tế",["nhẹ"]),
 ("walking","Bước đi","Nhún theo bước chân",["vlog"]),
 ("ken_burns_out_pan","Lùi + lia","Ken Burns lùi",["nhẹ"]),
 ("push_rotate_left","Đẩy + xoay trái","Năng động nhẹ",["vừa"]),
 ("drift_breathe","Trôi + thở","Cảnh giữ lâu",["nhẹ"]),
 ("yo_yo_zoom","Zoom qua lại","Zoom vào ra liên tục",["vui"]),
 ("mirror_flip","Lật gương","Lật ngang giữa cảnh",["vui"]),
 ("zoom_snap_back","Zoom chớp rồi trả","Nhấn nhanh rồi về",["vừa"]),
]:
    add("camera", id, name, desc, tags)

# ---------------- grades (more.tsx)
for id, name, desc, tags in [
 ("portra","Portra","Phim Kodak Portra – da đẹp, pastel ấm",["film","ấm"]),
 ("ektar","Ektar","Phim bão hoà cao",["film"]),
 ("cinestill_800t","CineStill 800T","Đêm tungsten xanh–đỏ",["film","tối"]),
 ("velvia","Velvia","Siêu bão hoà",["film","mạnh"]),
 ("tri_x","Tri-X","Đen trắng hạt",["bw","film"]),
 ("ilford_hp5","Ilford HP5","Đen trắng mềm có hạt",["bw","film"]),
 ("polaroid","Polaroid","Bạc màu ấm + vignette",["retro"]),
 ("instax","Instax","Sáng, xanh nhẹ",["retro","sáng"]),
 ("superia","Fuji Superia","Xanh lá nhẹ, bão hoà",["film"]),
 ("gold_200","Kodak Gold 200","Vàng ấm du lịch",["film","ấm"]),
 ("kodachrome","Kodachrome","Đỏ cam cổ điển",["film"]),
 ("agfa_vista","Agfa Vista","Hồng đỏ",["film"]),
 ("blockbuster","Blockbuster","Teal & orange mạnh",["cinematic","mạnh"]),
 ("matrix_green","Matrix","Xanh lá lạnh",["cinematic","tech"]),
 ("blade_runner","Blade Runner","Cam – xanh mù sương",["cinematic"]),
 ("wes_pastel","Wes Anderson","Pastel đối xứng",["cinematic","aesthetic"]),
 ("nolan_cool","Nolan lạnh","Xanh thép trầm",["cinematic","lạnh"]),
 ("fincher","Fincher","Vàng xanh u ám",["cinematic","tối"]),
 ("mad_max","Mad Max","Cam cháy tương phản",["cinematic","mạnh"]),
 ("moonlight","Moonlight","Hồng – cyan",["cinematic"]),
 ("drive_neon","Drive","Hồng neon đêm",["cinematic","neon"]),
 ("noir_blue","Noir xanh","Đen trắng ánh xanh",["bw","cinematic"]),
 ("blue_hour","Giờ xanh","Chạng vạng xanh",["lạnh"]),
 ("golden_hour","Giờ vàng","Nắng chiều vàng",["ấm"]),
 ("magic_hour","Giờ hồng","Hồng cam hoàng hôn",["ấm","aesthetic"]),
 ("midnight","Nửa đêm","Xanh đêm sâu",["tối"]),
 ("arctic","Bắc cực","Trắng lạnh",["lạnh","sáng"]),
 ("emerald","Ngọc lục bảo","Xanh ngọc",["màu"]),
 ("amber","Hổ phách","Cam vàng",["ấm"]),
 ("lavender","Oải hương","Tím nhạt",["aesthetic"]),
 ("peach","Đào","Cam hồng nhẹ",["aesthetic","ấm"]),
 ("cocoa","Cacao","Nâu ấm",["ấm"]),
 ("ocean","Đại dương","Xanh biển",["lạnh"]),
 ("crimson","Đỏ thẫm","Đỏ kịch tính",["mạnh"]),
 ("sakura","Hoa anh đào","Hồng phấn",["aesthetic"]),
 ("forest_moss","Rêu rừng","Xanh rêu",["tự nhiên"]),
 ("sand","Cát","Be cát",["ấm"]),
 ("hud_cyan","HUD cyan","Màn hình HUD",["tech"]),
 ("terminal_green","Terminal","Xanh lá màn hình",["tech"]),
 ("ice_tech","Tech băng","Xanh băng sáng",["tech","lạnh"]),
 ("carbon","Carbon","Tối, gần như không màu",["tech","tối"]),
 ("titanium","Titanium","Xám kim loại",["tech","giữ màu skin"]),
 ("holo","Holographic","Ánh cầu vồng",["tech","mạnh"]),
 ("ultraviolet","Ultraviolet","Tím UV",["tech","tối"]),
 ("punchy","Punchy","Tương phản + bão hoà",["giữ màu skin","mạnh"]),
 ("flat_log","Log phẳng","Như footage LOG chưa chỉnh",["kỹ thuật"]),
 ("crush_blacks","Đen sâu","Ép đen, tương phản",["kịch tính"]),
 ("lifted_fade","Nâng đen","Đen bạc mờ",["film"]),
 ("clarity","Clarity","Nét, rõ – giữ màu",["giữ màu skin"]),
 ("muted_earth","Đất trầm","Màu đất dịu",["tự nhiên"]),
 ("vibrant_pop","Vibrant","Rực, sáng",["mạnh"]),
 ("warm_contrast","Ấm tương phản","Ấm + gắt",["ấm"]),
 ("cool_contrast","Lạnh tương phản","Lạnh + gắt",["lạnh"]),
 ("bw_soft","Đen trắng mềm","Xám dịu",["bw"]),
 ("bw_warm","Đen trắng ấm","Ánh nâu",["bw"]),
 ("selenium","Selenium","Đen trắng ánh lạnh",["bw"]),
 ("cyanotype","Cyanotype","Xanh lam đơn sắc",["bw","retro"]),
 ("split_tone","Split tone","Cam sáng – xanh tối",["cinematic"]),
 ("red_duotone","Duotone đỏ","Hai tông đỏ",["mạnh"]),
 ("purple_duotone","Duotone tím","Hai tông tím",["mạnh"]),
 ("green_duotone","Duotone xanh lá","Hai tông xanh",["mạnh"]),
 ("gold_duotone","Duotone vàng","Hai tông vàng – luxury",["luxury"]),
 ("vintage_70s","Thập niên 70","Cam bạc, hạt",["retro"]),
 ("y2k_digicam","Máy ảnh số Y2K","Sáng, bão hoà, flash",["retro","y2k"]),
]:
    add("grade", id, name, desc, tags)

# ---------------- edit recipes (built from pacing patterns × the whole library)
PACE = {
    "calm": [4.2, 4.2, 4.2], "steady": [3.3] * 4, "quick": [2.2] * 6, "fast": [1.3] * 10, "rapid": [0.94] * 14,
    "wave": [1.2, 1.2, 3.6, 1.2, 1.2, 3.6, 1.2], "build": [3.0, 2.4, 1.9, 1.5, 1.2, 1.0, 0.8, 0.7, 0.6, 0.6],
    "hook": [2.4, 1.1, 1.1, 1.1, 3.6, 3.6], "duo": [6.4, 6.4],
}
SEQ = [1, 3, 5, 7, 9, 2, 4, 6, 8, 10]
MK = dict(deep_urban="mk_623", cat_walk="mk_371", close_up="mk_1167", hazy="mk_132", house02="mk_744", pop03="mk_729",
          romantic05="mk_759", techno_amb="mk_134", meditation="mk_441", rising_forest="mk_471", action="mk_474",
          curiosity="mk_480", mornings="mk_33", its_love="mk_834", voxscape="mk_571", infinity="mk_440",
          silent_descent="mk_614", drums01="mk_676", vastness="mk_184", drums05="mk_680", valley="mk_127",
          relax_beat="mk_292", forest_mist="mk_148", trap="mk_126", scifi="mk_464", uplift_bass="mk_726", stylz="mk_102",
          mushroom="mk_136", serene="mk_443", pop05="mk_695", september="mk_282", majestic="mk_475", funk="mk_105")
CAM_RATE = dict(slow_mo_push=0.5, slow_mo_static=0.5, fast_forward=1.8, slow_mo_quarter=0.25, slow_mo_075=0.75,
                slow_mo_pull=0.5, slow_mo_pan=0.5, fast_15=1.5, fast_25=2.5)
def R(id, name, desc, tags, pace, trans, grade, cam, music, titles, td=0.5, **extra):
    cams = cam if isinstance(cam, list) else [cam]
    # a shot plus its transition overlap fits the 5 s proxy; slow-mo uses less footage per second (mirrors RATE in render.mjs)
    lens = [min(L, round(4.7 / CAM_RATE.get(cams[i % len(cams)], 1) - td, 2)) for i, L in enumerate(PACE[pace])]
    off = sum(map(ord, id)) % len(SEQ)
    shots = [[SEQ[(off + i) % len(SEQ)], L, cams[i % len(cams)]] for i, L in enumerate(lens)]
    dur = round(sum(lens), 2)
    k = len(titles)
    T = []
    for i, t in enumerate(titles):
        fx, text = t[0], t[1]
        y = t[2] if len(t) > 2 else None
        if k == 1:
            at, d = 0.3, min(3.4, dur - 0.6)
        else:
            slot = dur / k
            at, d = i * slot + 0.25, slot - 0.45
        T.append([round(at, 2), round(d, 2), fx, text] + ([y] if y is not None else []))
    E(id, name, desc, tags, shots=shots, trans=trans, td=td, grade=grade, music=music, titles=T, **extra)

R("lux_gold_story","Câu chuyện vàng","Slow-mo, dip vàng, serif vàng – thương hiệu cao cấp",["luxury","chậm"],"calm","dip_gold","luxury_gold","slow_mo_push",MK["majestic"],[("gold_luxury","Lucas Atelier"),("blur_in","Từng đường cắt chuẩn xác"),("tracking_in","LUCAS")])
R("lux_monochrome","Luxury đơn sắc","Đen trắng mềm, lấy nét, chậm rãi",["luxury","bw"],"calm","dissolve_long","bw_soft","slow_mo_pan",M["lux"],[("blur_words","Tối giản là sang trọng")],td=0.9)
R("lux_bodoni_editorial","Tạp chí thời trang","Trượt parallax, chữ tạp chí, màu Portra",["luxury","tạp chí"],"steady","parallax_slide","portra","push_in_slow",M["lux_vibes"],[("tracking_in","LUCAS"),("mask_reveal","Skin MacBook"),("fade_up","Bộ sưu tập 2026"),("underline_slide","Đặt lịch ngay")])
R("lux_champagne","Champagne","Bloom dissolve, vàng mềm, lấp lánh",["luxury","aesthetic"],"calm","bloom_dissolve","gold_200","float",M["lux_motion"],[("shine_sweep","Lấp lánh như mới")],td=0.8,sfx=[[0.4,"syn_sparkle.mp3"]])
R("lux_night_drive","Đêm sang trọng","Midnight + neon nhẹ, trôi chậm",["luxury","tối"],"steady","glow_flash","midnight","drift_breathe",M["lounge"],[("glow_breathe","Midnight Edition"),("fade_up","Skin MacBook Air")])
R("tech_hud","Giao diện HUD","Lục giác, HUD cyan, chữ quét có vạch",["tech"],"steady","iris_hexagon","hud_cyan","push_in_medium",M["futuretech"],[("wipe_bar","SCAN 01 · MẶT LƯNG"),("wipe_bar","SCAN 02 · MẶT TRÊN"),("wipe_bar","SCAN 03 · KÊ TAY"),("wipe_bar","HOÀN TẤT ✓")],sfxCuts="syn_laser.mp3")
R("tech_terminal","Terminal","Glitch nhẹ, màu terminal, gõ lệnh",["tech","code"],"quick","glitch_soft","terminal_green","shake_light",MK["scifi"],[("typewriter_box","install skin --macbook"),("typewriter_box","fit --edges --no-bubbles"),("typewriter_box","done ✓")],td=0.35,sfxCuts="syn_glitch.mp3")
R("tech_titanium","Titanium Pro","Trượt thẻ app, màu titanium, chữ chrome",["tech","sang"],"steady","slide_scale_up","titanium","perspective_push",M["corpdrive"],[("chrome_metal","Titanium"),("mask_reveal","Bền. Mỏng. Nhẹ.")])
R("tech_ice","Tech băng giá","Tech băng, chữ chrome, zoom chéo",["tech","lạnh"],"steady","cross_zoom","ice_tech","push_in_fast",M["future"],[("chrome_metal","Ice Silver"),("slide_up_words","Mát lạnh từng đường nét")])
R("tech_holo","Holographic","Ánh cầu vồng, ký tự xoay 3D",["tech","mạnh"],"quick","hue_dissolve","holo","orbit",M["groove"],[("letter_spin","HOLO SKIN"),("gradient_flow","Đổi màu theo góc nhìn")])
R("tech_carbon_dark","Carbon tối","Carbon, crash zoom giữa cảnh, impact",["tech","tối","mạnh"],"quick","shake_zoom","carbon","crash_zoom_mid",M["darktech"],[("depth_3d","CARBON"),("stamp","Siêu bền")],td=0.35,sfxCuts=IMP)
R("tech_spec_sheet","Bảng thông số","Thông số hiện từng dòng, khung tĩnh",["tech","thông tin"],"steady","wipe_soft","clarity","static",M["progress"],[("brackets","Dày 0.2mm"),("brackets","Chống xước"),("brackets","Từ tính"),("brackets","Bảo hành 1 năm")],sfxCuts=CLK)
R("tech_launch","Ra mắt sản phẩm","Đẩy phối cảnh, rọi đèn, vệt sáng",["tech","sản phẩm"],"steady","light_sweep","dramatic_hdr","perspective_push",M["trailer"],[("spotlight","Giới thiệu"),("tracking_in","LUCAS SKIN 2026"),("fade_up","Có mặt tại cửa hàng")],sfx=[[3.2,"syn_boom.mp3"]])
R("cine_blockbuster","Bom tấn","Teal & orange mạnh, letterbox, boom",["cinematic","mạnh"],"build","zoom_through","blockbuster","push_in_fast",M["trailer"],[("shutter","Sắp ra mắt"),("zoom_settle","LUCAS SKIN")],td=0.4,layout=["bars"],sfx=[[4.8,"syn_boom.mp3"]])
R("cine_noir","Phim noir","Noir xanh, nhúng đen, chậm",["cinematic","bw"],"calm","dip_black","noir_blue","focus_in",M["cin_insp"],[("fade_up","Một đêm ở Lucas…"),("blur_in","…chiếc MacBook đổi khác")])
R("cine_bladerunner","Blade Runner","Cam–xanh mù sương, lens flare",["cinematic"],"steady","lens_flare","blade_runner","drift_diag",MK["vastness"],[("tracking_in","2049"),("fade_up","Skin cho tương lai")],layout=["bars"])
R("cine_wes","Wes Anderson","Pastel đối xứng, khung tĩnh, cắt thẳng",["cinematic","aesthetic"],"steady","cut","wes_pastel","static",MK["september"],[("split_line","Chương I Bóc lớp đế"),("split_line","Chương II Dán và miết"),("split_line","Chương III Hoàn thiện"),("split_line","Hết Cảm ơn bạn")])
R("cine_trailer_drums","Trailer trống trận","Trống điện ảnh, crash zoom, chữ đóng dấu",["cinematic","mạnh"],"build","shake_zoom","dramatic_hdr","crash_zoom",MK["drums01"],[("stamp","Không keo"),("stamp","Không bọt"),("stamp","Không trầy")],td=0.3,sfx=[[0.2,"syn_boom.mp3"]])
R("cine_desat_memory","Ký ức","Hoà tan mất màu: trước (xám) → sau (màu)",["cinematic","before-after"],"duo","desat_dissolve","bw_warm","slow_mo_push",M["piano"],[("blur_in","Ngày đầu tiên…"),("fade_up","…và hôm nay")],td=0.9)
R("cine_split_tone","Split tone","Cam sáng xanh tối, kéo nét",["cinematic"],"steady","blur_dissolve","split_tone","focus_out_end",M["cin_corp"],[("char_rise","Đẹp như phim")])
R("cine_epic_reveal","Reveal hoành tráng","Zoom lùi reveal, loé ống kính, Majestic",["cinematic","reveal"],"calm","lens_flare","teal_orange","zoom_out_reveal",MK["drums05"],[("spotlight","Thành phẩm")],td=0.8,sfx=[[0.5,"syn_riser.mp3"]])
R("tiktok_hook_yellow","Hook vàng TikTok","Hook vàng viền đen + crash zoom + phụ đề",["tiktok","hook"],"wave","cut","vivid","crash_zoom",M["upbeat"],[("word_pop","ĐỪNG ĐỂ MÁY TRẦN!"),("caption_pop","Xem mình dán nè"),("caption_pop","Kết quả bất ngờ")],sfx=[[0.2,IMP]])
R("tiktok_feed_swipe","Vuốt feed","Chuyển cảnh vuốt lên như feed, nhịp nhanh",["tiktok","nhanh"],"fast","swipe_up_scale","vibrant_pop","beat_pulse",MK["pop03"],[("slide_up_words","Lướt tới cuối nha 👇")],td=0.35,sfxCuts=WH2)
R("tiktok_pov_sticker","POV sticker","Sticker viền trắng, cầm tay, màu Instax",["tiktok","vlog"],"steady","cut","instax","handheld",MK["september"],[("sticker","POV:"),("bubble","Dán có bọt không?"),("bubble","Không hề nha!"),("sticker","Xinh xỉu")])
R("tiktok_hashtag","Hashtag","Hashtag bật, nhịp vừa, kết bằng CTA",["tiktok","mxh"],"quick","slide_bounce","vivid","push_in_fast",MK["pop05"],[("hashtag","skin macbook"),("hashtag","lucas dán đẹp"),("word_pop","Follow để xem tiếp")],sfxCuts=POP)
R("tiktok_countdown","Đếm ngược 3-2-1","Đếm ngược rồi reveal",["tiktok","hook"],"hook","cut","contrast_pop","zoom_steps",M["techintro"],[("stamp","3"),("stamp","2"),("stamp","1"),("emoji_burst","Ta-da!")],sfx=[[0.2,"syn_tick.mp3"],[3.5,"syn_tick.mp3"],[6.7,"syn_tick.mp3"],[9.9,MAG]])
R("tiktok_question","Hỏi – đáp","Bong bóng thoại hỏi đáp, cầm tay nhẹ",["tiktok","bán hàng"],"steady","slide_fade_left","bright_airy","handheld_subtle",MK["mornings"],[("bubble","Skin có làm nóng máy không?"),("bubble","Không nha, mỏng 0.2mm"),("bubble","Tháo ra có để keo?"),("bubble","Sạch bong luôn!")])
R("tiktok_meme_zoom","Meme zoom","Zoom giật, rung, chữ đóng dấu – hài",["tiktok","mạnh"],"quick","earthquake","vibrant_pop","crash_zoom",MK["trap"],[("stamp","Ủa đẹp vậy?"),("emoji_burst","Đỉnh!")],td=0.35,sfx=[[1.9,"syn_boom.mp3"],[6.3,"syn_boom.mp3"]])
R("reels_clean_white","Reels trắng sạch","Nhãn hộp trắng, quét mềm, sáng thoáng",["reels","sạch"],"steady","wipe_soft_up","bright_airy","push_in_medium",M["corp_min"],[("slide_up_words","Bước 1 · Vệ sinh"),("slide_up_words","Bước 2 · Dán"),("slide_up_words","Bước 3 · Miết mép"),("slide_up_words","Xong!")])
R("reels_aesthetic_film","Aesthetic film","Polaroid + hạt phim, ký tự hiện ngẫu nhiên",["aesthetic","film"],"calm","ink_bleed","polaroid","float",MK["serene"],[("letter_random","một ngày chậm rãi"),("letter_random","bên chiếc máy mới")],td=0.8,layout=["grain"])
R("reels_sakura","Hoa anh đào","Hồng phấn, bloom, chữ mềm",["aesthetic","dễ thương"],"calm","bloom_dissolve","sakura","dreamy_blur",MK["its_love"],[("wave","Skin hồng Blush 🌸")],td=0.8)
R("reels_mint","Bạc hà tươi","Bạc hà, chấm tròn lan, chữ rơi nảy",["aesthetic","tươi"],"steady","dots_reveal","mint_fresh","breathing",MK["pop05"],[("letter_drop","Tươi mới"),("letter_drop","Mát mắt")])
R("asmr_macro","ASMR cận cảnh","Đẩy vào chi tiết, slow-mo 0.75x, gần như không chữ",["asmr","nhẹ"],"calm","dissolve","soft_light",["zoom_to_bc","zoom_to_tr","zoom_to_ml"],M["piano"],[("fade_up","🎧",0.08)],vol=0.25)
R("asmr_quarter_speed","ASMR siêu chậm","Slow-mo 0.25x, thao tác mượt",["asmr","slow-mo"],"duo","dissolve_long","soft_light","slow_mo_quarter",MK["meditation"],[("blur_in","Chậm lại một chút")],td=1.0,vol=0.3)
R("asmr_peel_close","Bóc lớp đế cận","Cận tay bóc, punch-in, pop nhẹ",["asmr","satisfying"],"wave","cut","clarity",["punch_in","static","zoom_to_bc"],M["lofi"],[("word_pop","Oddly satisfying")],sfx=[[2.4,"syn_pop.mp3"],[8.4,"syn_pop.mp3"]])
R("sale_flash","Flash sale","Băng tin, huy hiệu giảm giá, nhịp nhanh",["bán hàng","sale"],"fast","whip_right","vibrant_pop","beat_pulse",MK["action"],[("badge_circle","−20%"),("news_ticker","Giảm 20% skin MacBook – chỉ tuần này")],td=0.3,sfxCuts=WH)
R("sale_breaking","Tin nóng","Hộp đỏ, rung khi cắt, đếm số",["bán hàng","khuyến mãi"],"quick","shake_cut","punchy","impact_shake",M["upbeat"],[("stamp","TIN NÓNG"),("counter","Còn 50 suất"),("box_pop","Inbox ngay")],td=0.3,sfxCuts=IMP)
R("sale_price_reveal","Lộ giá","Giấu giá rồi reveal bằng hộp quét",["bán hàng"],"steady","glow_flash","contrast_pop","snap_detail",M["insp_build"],[("fade_up","Đoán giá xem?"),("box_wipe","Chỉ 390K"),("badge_circle","Tặng lau màn"),("two_tone","Đặt lịch ngay")],sfx=[[3.3,MAG]])
R("sale_testimonial","Khách nói gì","Bong bóng thoại + nhãn kính, ấm",["bán hàng","review"],"steady","slide_fade_left","peach","handheld_subtle",MK["mornings"],[("bubble","Đẹp hơn mình nghĩ!"),("bubble","Không bị lệch mép"),("glass_plate","⭐⭐⭐⭐⭐ 5/5"),("two_tone","Cảm ơn bạn 🙏")])
R("sale_bundle","Combo","Danh sách combo, đẩy dọc, tick",["bán hàng","danh sách"],"steady","push_up","clarity","push_in_slow",MK["infinity"],[("two_tone","Combo trọn bộ"),("box_pop","✓ Skin mặt lưng"),("box_pop","✓ Kê tay & trackpad"),("box_pop","✓ Màn từ tính")],sfxCuts="syn_tick.mp3")
R("tutorial_numbered","Hướng dẫn có số","Số bước lớn, quét mềm, thanh tiến độ",["hướng dẫn","bước"],"steady","wipe_soft","apple_crisp","push_in_slow",M["corp_min"],[("slide_up_words","01 Lau sạch"),("slide_up_words","02 Canh mép"),("slide_up_words","03 Miết từ giữa"),("slide_up_words","04 Kiểm tra góc")],layout=["progress"],sfxCuts=CLK)
R("tutorial_tips","Mẹo nhỏ","Bút dạ quang nhấn mẹo, khung tĩnh",["hướng dẫn","mẹo"],"steady","dissolve","bright_airy","static",MK["curiosity"],[("marker_highlight","Mẹo 1: lau cồn"),("marker_highlight","Mẹo 2: miết từ giữa"),("marker_highlight","Mẹo 3: sấy nhẹ góc"),("emoji_burst","Thử ngay!")])
R("tutorial_mistakes","3 lỗi hay gặp","Đóng dấu lỗi rồi cách sửa",["hướng dẫn","bán hàng"],"steady","shake_cut","classic_chrome","punch_in",M["future"],[("stamp","Lỗi 1: bọt khí"),("stamp","Lỗi 2: lệch mép"),("stamp","Lỗi 3: bụi"),("two_tone","Đến Lucas cho chắc")],td=0.3,sfxCuts=IMP)
R("tutorial_timelapse","Timelapse quá trình","Tua 2.5x cả quá trình, chữ đếm",["hướng dẫn","tua"],"rapid","cut","contrast_pop","fast_25",M["techhouse"],[("counter","18 phút trong 13 giây")])
R("beat_bounce","Nảy theo beat","Zoom nảy, cắt theo nhịp, chữ đập",["beat","năng lượng"],"fast","cut","vivid","bounce_zoom",MK["house02"],[("pulse_beat","FEEL THE BEAT"),("pulse_beat","LUCAS")])
R("beat_heartbeat","Nhịp tim","Phập nhịp tim, tối, đỏ thẫm",["beat","kịch tính"],"quick","cut","crimson","heartbeat_zoom",MK["mushroom"],[("glow_breathe","Hồi hộp…"),("zoom_settle","Reveal!")],sfx=[[0.2,"syn_heartbeat.mp3"],[4.6,"syn_heartbeat.mp3"]])
R("beat_strobe","Chớp theo beat","Cắt 0.94s, chớp phim, rung beat",["beat","mạnh"],"rapid","film_flash","punchy","beat_shake",MK["deep_urban"],[("karaoke","Nhanh gọn đẹp")],td=0.3)
R("beat_yoyo","Zoom yo-yo","Zoom ra vào liên tục theo nhạc house",["beat","vui"],"quick","cut","vivid","yo_yo_zoom",MK["house02"],[("slot_roll","Dán – Miết – Xong")])
R("story_three_act","3 hồi","Mở – thân – kết, mỗi hồi một màu",["kể chuyện"],"steady","dip_black","cinestill_800t","drift_breathe",M["cin_insp"],[("split_line","Hồi 1 Máy trần"),("split_line","Hồi 2 Biến hình"),("split_line","Hồi 3 Hoàn hảo"),("fade_up","Hết.")])
R("story_diary","Nhật ký","Viết tay, phim ấm, lật trang",["kể chuyện","aesthetic"],"steady","page_turn","kodak_warm","handheld_subtle",MK["serene"],[("handwrite","Ngày 4/11"),("handwrite","Dán skin cho em Air"),("handwrite","Màu Midnight"),("handwrite","Thích ghê")],td=0.7)
R("story_before_after_flip","Lật trước – sau","Lật 3D giữa máy trần và thành phẩm",["before-after"],"duo","flip3d","vivid","slow_mo_push",M["lux_vibes"],[("box_pop","TRƯỚC"),("box_pop","SAU")],td=0.6,sfx=[[6.2,WH]])
R("story_door_reveal","Mở cửa reveal","Cửa mở ra thành phẩm",["reveal"],"duo","door_open","golden_hour","slow_mo_pan",MK["valley"],[("fade_up","Mở ra…"),("shine_sweep","…máy như mới")],td=0.8)
R("story_vlog_walk","Vlog đi dạo","Bước chân, phụ đề TikTok, màu Gold 200",["vlog","phụ đề"],"steady","cut","gold_200","walking",MK["funk"],[("caption_pop","Ghé Lucas dán skin nè"),("caption_pop","Chọn màu Midnight"),("caption_pop","Chờ có 18 phút"),("caption_pop","Ưng quá trời")])
R("retro_70s","Thập niên 70","Màu 70s, cháy phim, chữ bóng đổ dài",["retro"],"steady","film_burn","vintage_70s","handheld",MK["funk"],[("long_shadow","Groovy Skin"),("rainbow","Since 1970")],td=0.7,layout=["grain"])
R("retro_y2k","Y2K","Máy ảnh số Y2K, ngôi sao, chữ rỗng neon",["retro","y2k"],"quick","iris_star","y2k_digicam","tilt_left",MK["pop03"],[("letter_random","Y2K SKIN"),("sticker","so cute")],td=0.6,sfxCuts="syn_sparkle.mp3")
R("retro_polaroid","Polaroid","Khung bo góc, Polaroid, ảnh tĩnh",["retro","khung"],"steady","dip_white","polaroid","freeze_end",MK["serene"],[("handwrite","kỷ niệm #1"),("handwrite","kỷ niệm #2")],layout=["frame"],sfx=[[3.2,"syn_shutter.mp3"],[9.8,"syn_shutter.mp3"]])
R("retro_vhs_rewind","Tua băng VHS","VHS, glitch, chữ REC",["retro"],"quick","glitch","vhs_retro","handheld_heavy",M["lofi"],[("flicker_in","PLAY ▶"),("typewriter","REC ● 2026")],td=0.35)
R("minimal_mono","Tối giản đơn sắc","Đen trắng, gạch trên, khung tĩnh",["tối giản","bw"],"calm","dissolve","bw_classic","static",M["sci_min"],[("underline_slide","Less is more")])
R("minimal_white_space","Khoảng trắng","Sáng high-key, chữ mảnh",["tối giản","sáng"],"calm","dissolve","high_key","push_in_slow",MK["meditation"],[("char_rise","Thuần khiết")])
R("minimal_apple_card","Apple card","Chồng thẻ, Inter Tight, tech sạch",["tối giản","apple"],"steady","card_stack","tech_clean","push_in_slow",M["corpdrive"],[("mask_reveal","Mỏng."),("mask_reveal","Nhẹ."),("mask_reveal","Bền."),("tracking_in","LUCAS")],td=0.7)
R("energy_sport","Thể thao","Nghiêng, lia nhanh, chữ nghiêng lao",["năng lượng","thể thao"],"fast","whip_up","punchy","tilt_right",MK["action"],[("skew_in","NHANH"),("skew_in","MẠNH"),("skew_in","CHUẨN")],td=0.3,sfxCuts=WH)
R("energy_spin","Xoay vòng","Xoay 360, zoom xoáy, vui",["năng lượng","vui"],"quick","zoom_spin","vibrant_pop","spin_360",MK["trap"],[("elastic","Quay đều quay đều!")],td=0.5,sfxCuts=WH2)
R("energy_edm","EDM drop","Dồn nhịp rồi drop, sub drop + chớp",["năng lượng","beat"],"build","flash_dissolve","neon_night","push_in_extreme",MK["rising_forest"],[("zoom_words","Ready?"),("zoom_settle","DROP!")],td=0.3,layout=["flash"],sfx=[[4.9,"syn_subdrop.mp3"]])
R("calm_morning","Buổi sáng","Nắng sớm, trôi chậm, chữ mềm",["nhẹ","ấm"],"calm","dissolve","warm_golden","drift_diag_tr",MK["mornings"],[("blur_in","Chào buổi sáng ☀️"),("fade_up","Máy mới, ngày mới")])
R("calm_rain","Ngày mưa","Xanh lạnh, mơ màng, piano",["nhẹ","lạnh"],"calm","dip_blur","blue_hour","dreamy_blur",M["piano"],[("blur_words","Mưa ngoài kia… máy vẫn đẹp")],td=0.8)
R("calm_forest","Rừng sương","Rêu rừng, ambient, lơ lửng",["nhẹ","tự nhiên"],"calm","ink_bleed","forest_moss","float",MK["forest_mist"],[("letter_random","yên bình")],td=0.9)
R("product_360","Xoay quanh sản phẩm","Quay quanh 2 chiều, lục giác, Clarity",["sản phẩm","3d"],"steady","cube","clarity",["orbit","orbit_reverse"],M["cin_corp"],[("chrome_metal","360°"),("fade_up","Ôm khít mọi góc")],td=0.7)
R("product_detail_tour","Tour chi tiết","Đẩy vào 4 góc máy, nhãn chỉ chi tiết",["sản phẩm","chi tiết"],"steady","dissolve","apple_crisp",["zoom_to_tl","zoom_to_tr","zoom_to_bl","zoom_to_br"],M["sci_min"],[("brackets","Góc trên trái"),("brackets","Góc trên phải"),("brackets","Kê tay"),("brackets","Trackpad")])
R("product_freeze_callout","Dừng hình chú thích","Dừng hình đen trắng + chú thích",["sản phẩm","freeze"],"steady","cut","contrast_pop","freeze_bw",M["future"],[("bubble","Mép ôm khít"),("bubble","Không bọt khí"),("bubble","Đúng màu máy"),("two_tone","Lucas Skin")],sfx=[[1.6,"syn_shutter.mp3"],[4.9,"syn_shutter.mp3"],[8.2,"syn_shutter.mp3"]])
R("brand_signature_v2","Signature v2","Phiên bản mới của nhãn lợi ích nhà Lucas: thẻ trồi, glass, Follow",["nhà Lucas","bán hàng"],"steady","slide_scale_up","contrast_pop","push_in_slow",M["tech_calm"],[("two_tone","Skin cùng màu máy"),("glass_plate","Chống trầy mặt đáy"),("box_pop","Ôm khít từng mép"),("two_tone","Follow Lucas 🔔")])
R("brand_outro_cta","Outro CTA","Kết bằng slogan + nút Follow, vàng",["nhà Lucas","outro"],"duo","dissolve","luxury_gold","slow_mo_pull",M["lux"],[("gold_luxury","Đẹp như chưa dán"),("box_pop","Follow Lucas 🔔")],td=0.8,sfx=[[6.6,"syn_notify.mp3"]])

# ================= third batch (Nov 2026, extra.tsx): every section past 200 =================
# ---------------- text: new animations
for id, name, desc, tags, p in [
 ("char_fade","Từng ký tự hiện mờ","Nhẹ, tinh tế cho tiêu đề ngắn",["nhẹ","tinh tế"],{}),
 ("char_blur","Từng ký tự lấy nét","Sang, chậm rãi",["sang"],{}),
 ("char_scale_down","Ký tự thu từ lớn","Hook, nhấn mạnh",["hook"],{}),
 ("char_slide_left","Ký tự trượt nối đuôi","Năng động, gọn",["năng lượng"],{}),
 ("char_flip_x","Ký tự lật dọc 3D","Tech, bảng lật",["3d","tech"],{}),
 ("char_wave_in","Ký tự sóng rồi lặng","Vui, mềm mại",["vui"],{}),
 ("char_color_cascade","Ký tự đổi màu lan","Màu nhấn chạy qua chữ",["nhấn"],{}),
 ("char_spring_pop","Ký tự bật lò xo","Vui, năng lượng",["vui","năng lượng"],{}),
 ("char_skate","Ký tự trượt nghiêng","Tốc độ, thể thao",["năng lượng","thể thao"],{}),
 ("char_from_center","Hiện từ giữa ra","Logo, tên sản phẩm",["sang","logo"],{"text1":"LUCAS SKIN"}),
 ("words_alternate","Từ vào xen trái phải","Nhịp điệu, slogan",["kinetic"],{}),
 ("word_fall","Từ rơi xoay","Vui, bất ngờ",["vui"],{}),
 ("word_blur_up","Từ trồi lên lấy nét","Phụ đề sang",["sang","phổ biến"],{}),
 ("word_flip_down","Từ lật xuống","Bảng hiệu, 3D",["3d"],{}),
 ("word_stretch","Từ co giãn ngang","Kinetic mạnh",["kinetic"],{}),
 ("word_box_cascade","Hộp màu từng từ","Nhãn lợi ích nổi bật",["nhãn","nhà Lucas"],{"text1":"Chống trầy mặt đáy","text2":"Ôm khít từng mép"}),
 ("word_highlight_seq","Tô nền từng từ","Đọc theo nhịp, karaoke nền",["beat"],{}),
 ("word_zoom_through","Từ lao từ camera","Hook, kịch tính",["hook","mạnh"],{}),
 ("word_cycle","Từng từ lớn rồi cả câu","Flash card, nhịp nhanh",["hook","nhịp nhanh"],{"text1":"Dán – Miết – Xong – Đẹp"}),
 ("split_halves","Hai nửa trượt ghép","Tiêu đề điện ảnh",["cinematic"],{}),
 ("stretch_in","Kéo giãn ngang","Đàn hồi, vui",["vui"],{}),
 ("squash_bounce","Nén nảy","Hoạt hình, vui",["vui"],{}),
 ("roll_down","Cuộn xuống 3D","Bảng hiệu lật",["3d"],{}),
 ("zoom_out_blur","Thu nhỏ từ mờ","Mở cảnh mềm",["nhẹ"],{}),
 ("plane_rise","Mặt phẳng dựng lên","Phối cảnh, điện ảnh",["cinematic","3d"],{}),
 ("marquee","Chữ chạy ngang","Băng rôn, khuyến mãi",["thông tin","sale"],{"text1":"Freeship toàn quốc","text2":"Giảm 20% skin MacBook"}),
 ("split_flap","Bảng lật sân bay","Thông số, mã, giờ",["tech","retro"],{"text1":"MACBOOK AIR M3","text2":"SKIN 0.2MM"}),
 ("redact_reveal","Gỡ vạch che","Bí mật, reveal",["reveal"],{}),
 ("glitch_slice","Cắt lát glitch","Tech, mạnh",["tech","mạnh"],{"text1":"TECH SKIN"}),
 ("chromatic_settle","Tách màu hội tụ","Tech sang",["tech"],{}),
 ("shadow_lift","Nhấc chữ đổ bóng","Nổi khối nhẹ",["nhẹ"],{}),
 ("extrude_grow","Khối 3D dày dần","Poster, retro",["3d","retro"],{"text1":"SALE 20%"}),
 ("mirror_reflect","Phản chiếu mặt bàn","Sản phẩm, sang",["sang"],{"text1":"MacBook Air","text2":"Midnight Edition"}),
 ("strike_reveal","Gạch ngang rồi hiện","Đổi ý, so sánh",["nhấn"],{}),
 ("box_outline_draw","Khung vẽ quanh chữ","Tối giản, nhãn",["tối giản"],{}),
 ("cursor_select","Bôi đen chọn chữ","Kiểu màn hình máy tính",["tech","vui"],{}),
 ("smoke_in","Tụ khói","Bí ẩn, mềm",["cinematic"],{}),
 ("neon_draw","Neon vẽ nét","Đêm, tech",["neon","tech"],{"text1":"OPEN 24/7","text2":"LUCAS SKIN"}),
 ("pop_stroke","Bật viền màu","Sticker, vui",["vui","mxh"],{}),
 ("letter_colors","Ký tự nhiều màu","Trẻ em, vui",["vui","trẻ"],{"text1":"Siêu dễ thương","text2":"Màu nào cũng có"}),
 ("hue_chars","Cầu vồng từng chữ","Holographic, vui",["vui","trẻ"],{}),
 ("bounce_line","Cả dòng rơi nảy","Vui, bất ngờ",["vui"],{}),
 ("tunnel_in","Đường hầm viền","Tech, chiều sâu",["tech"],{}),
 ("spin_in_2d","Xoay vào","Năng động",["năng lượng"],{}),
 ("pill_expand","Viên nhãn mở rộng","Nhãn bước, CTA",["nhãn","CTA"],{"text1":"Đặt lịch ngay","text2":"Bảo hành 1 năm"}),
 ("heartbeat_text","Đập nhịp tim","Hồi hộp, sale giờ chót",["beat","sale"],{"text1":"Chỉ còn hôm nay"}),
 ("typing_bubble","Đang nhập tin nhắn","Hỏi đáp, chat",["vui","chat"],{"text1":"Shop ơi dán mất bao lâu?","text2":"18 phút thôi nha!"}),
 ("vertical_ticker","Từ xếp dọc","Poster dọc, liệt kê",["poster"],{"text1":"Dán Miết Xong"}),
 ("sticker_slap","Dán sticker","Vui, mạng xã hội",["vui","mxh"],{"text1":"Xinh xỉu","text2":"Best seller"}),
 ("gradient_shine_chars","Vệt sáng màu nhấn","Tên sản phẩm, sang",["sang"],{}),
]:
    add("text", id, name, desc, tags, **p)

# ---------------- text: presets (third batch; new looks live in extra.tsx EXTRA_LOOKS)
for id, name, desc, tags, anim, look, font, extra in [
 ("p_hook_orange","Hook cam viền đen","Cam nổi, viền đen, bật lò xo từng ký tự",["preset","hook","tiktok"],"char_spring_pop","orange_stroke","bangers",{"text1":"ĐỪNG BỎ LỠ!"}),
 ("p_hook_pink","Hook hồng viền đen","Hồng TikTok, từ lao từ camera",["preset","hook"],"word_zoom_through","pink_stroke","anton",{"text1":"XEM HẾT NHA!"}),
 ("p_hook_cyan","Hook cyan tech","Cyan viền tối, tách màu hội tụ",["preset","hook","tech"],"chromatic_settle","cyan_stroke","chakra_petch",{"text1":"NÂNG CẤP NGAY"}),
 ("p_hook_red","Hook đỏ viền trắng","Đỏ cảnh báo, rung đập",["preset","hook","sale"],"heartbeat_text","red_stroke","vina_sans",{"text1":"SALE SẬP SÀN"}),
 ("p_lime_label","Nhãn chanh","Hộp xanh chanh, từ trồi lấy nét",["preset","nhãn","trẻ"],"word_blur_up","lime_box","cal_sans",{"text1":"Mới về hôm nay","text2":"Màu Lime Green"}),
 ("p_blue_label","Nhãn xanh dương","Hộp xanh, trượt nối đuôi",["preset","nhãn","tech"],"char_slide_left","blue_box","readex_pro",{"text1":"Chính hãng 100%","text2":"Bảo hành 12 tháng"}),
 ("p_pink_pill","Viên nhãn hồng","Hộp hồng bo tròn, bật",["preset","nhãn","dễ thương"],"stretch_in","pink_box","nunito",{"text1":"Dễ thương xỉu","text2":"Màu Blush Pink"}),
 ("p_cream_serif","Serif kem","Serif kem ấm, hiện từ giữa",["preset","luxury","ấm"],"char_from_center","cream","cormorant_sc",{"text1":"Atelier Lucas","text2":"Thủ công từng mép"}),
 ("p_purple_neon","Neon tím","Phát sáng tím, vẽ nét",["preset","neon"],"neon_draw","purple_glow","tilt_neon",{"text1":"NIGHT DROP","text2":"Skin Galaxy"}),
 ("p_white_glow","Chữ trắng phát sáng","Lấy nét từng ký tự, glow",["preset","sang"],"char_blur","white_glow","raleway",{"text1":"Tinh khôi","text2":"Starlight Edition"}),
 ("p_retro_sticker","Sticker retro","Bóng đổ 2 lớp retro",["preset","retro"],"sticker_slap","retro_shadow","sigmar",{"text1":"Groovy!","text2":"Since 2020"}),
 ("p_ink_note","Ghi chú mực","Hộp trắng mờ, chữ mực, viết tay",["preset","viết tay"],"word_blur_up","ink","grape_nuts",{"text1":"Mẹo: lau cồn trước khi dán","text2":"Miết từ giữa ra"}),
 ("p_led_board","Bảng LED","Chữ ma trận, bảng lật",["preset","tech","retro"],"split_flap","white","handjet",{"text1":"GATE 07 · DÁN SKIN","text2":"ON TIME ✓"}),
 ("p_comic_pop","Truyện tranh","Bangers viền cam, nảy",["preset","vui"],"squash_bounce","orange_stroke","bangers",{"text1":"BÙM! ĐẸP QUÁ"}),
 ("p_gothic_rock","Gothic rock","Blackletter, cắt lát glitch",["preset","rock"],"glitch_slice","white_stroke","grenze_gotisch",{"text1":"Dark Edition"}),
 ("p_graffiti","Graffiti","Sedgwick Ave, xoay vào",["preset","street"],"spin_in_2d","pink_stroke","sedgwick_ave",{"text1":"Street Skin"}),
 ("p_kids_color","Trẻ em nhiều màu","Ký tự nhiều màu, chữ tròn",["preset","vui","trẻ"],"letter_colors","white","cherry_bomb_one",{"text1":"Cute quá trời","text2":"Bé nào cũng mê"}),
 ("p_luxury_script_glow","Script phát sáng","Corinthia glow, tụ khói",["preset","luxury","script"],"smoke_in","white_glow","corinthia",{"text1":"Lucas Atelier","text2":"Made to last"}),
 ("p_mono_select","Mono bôi đen","Geist Mono, chọn chữ như màn hình",["preset","tech"],"cursor_select","white","geist_mono",{"text1":"skin.apply(macbook)","text2":"// không bọt khí"}),
 ("p_slab_poster","Slab poster","Bevan khối dày dần",["preset","poster"],"extrude_grow","white","bevan",{"text1":"CHẮC CHẮN"}),
 ("p_magazine_flip","Tạp chí lật","Playfair lật từng từ",["preset","tạp chí"],"word_flip_down","white","playfair",{"text1":"Số đặc biệt tháng 11"}),
 ("p_grotesk_alt","Grotesk xen kẽ","Familjen Grotesk vào trái phải",["preset","kinetic"],"words_alternate","white","familjen_grotesk",{"text1":"Mỏng nhẹ bền đẹp"}),
 ("p_wide_tech","Tech siêu rộng","Lexend Zetta, hiện từ giữa",["preset","tech"],"char_from_center","white","lexend_zetta",{"text1":"PRO SKIN"}),
 ("p_condensed_ticker","Hẹp xếp dọc","Fira Extra Condensed xếp từ dọc",["preset","poster"],"vertical_ticker","white_stroke","fira_sans_extra_condensed",{"text1":"NHANH GỌN ĐẸP"}),
 ("p_chat_bubble","Bong bóng chat","Đang nhập rồi hiện tin nhắn",["preset","chat"],"typing_bubble","white","sn_pro",{"text1":"Còn màu Midnight không shop?","text2":"Còn nha bạn ơi!"}),
 ("p_price_heartbeat","Giá đập nhịp","Prompt đậm, viền cam",["preset","sale"],"heartbeat_text","orange_stroke","prompt",{"text1":"CHỈ 390K"}),
 ("p_marquee_sale","Băng rôn sale","Chữ chạy hộp chanh",["preset","sale"],"marquee","lime_box","barlow_semi_condensed",{"text1":"FLASH SALE · GIẢM 20%"}),
 ("p_pill_cta","Nút CTA","Viên nhãn mở rộng, Cal Sans",["preset","CTA","nhà Lucas"],"pill_expand","white","cal_sans",{"text1":"Follow Lucas ngay","text2":"Inbox đặt lịch"}),
 ("p_reflect_lux","Phản chiếu sang","Noto Serif Display phản chiếu",["preset","luxury"],"mirror_reflect","white","noto_serif_display",{"text1":"Midnight","text2":"Limited Edition"}),
 ("p_box_outline_min","Khung tối giản","Questrial trong khung vẽ",["preset","tối giản"],"box_outline_draw","white","questrial",{"text1":"Less but better"}),
 ("p_redacted","Tài liệu mật","Mono, gỡ vạch che",["preset","reveal"],"redact_reveal","white","ibm_plex_mono",{"text1":"Giá chỉ 390K","text2":"Không keo, không bọt"}),
 ("p_strike_price","Gạch giá cũ","Strike rồi hiện giá mới",["preset","sale"],"strike_reveal","white","league_spartan",{"text1":"490K → 390K"}),
 ("p_highlight_seq","Tô từng từ","Tô nền từng từ, Nunito",["preset","beat"],"word_highlight_seq","white","nunito",{"text1":"Dán một lần dùng cả năm"}),
 ("p_tunnel_tech","Đường hầm tech","Unica One, đường hầm viền",["preset","tech"],"tunnel_in","white","unica_one",{"text1":"WARP SPEED"}),
 ("p_plane_cinema","Mặt phẳng điện ảnh","Cinzel-like serif dựng lên",["preset","cinematic"],"plane_rise","cream","old_standard_tt",{"text1":"Một câu chuyện về chiếc MacBook"}),
 ("p_split_title","Tiêu đề ghép đôi","Montagu Slab hai nửa trượt",["preset","cinematic"],"split_halves","white","montagu_slab",{"text1":"HỒI KẾT"}),
 ("p_zoom_blur_serif","Serif thu từ mờ","Spectral thu nhỏ từ mờ",["preset","sang"],"zoom_out_blur","white","spectral",{"text1":"Bình yên trong từng chi tiết"}),
 ("p_neon_handjet","LED neon","Handjet neon cyan",["preset","neon","tech"],"char_flip_x","neon_cyan","handjet",{"text1":"SYSTEM ONLINE"}),
 ("p_brush_drop","Bút lông rơi","Potta One rơi xoay",["preset","brush"],"word_fall","white_stroke","potta_one",{"text1":"Quá đỉnh luôn"}),
 ("p_bubble_round","Bong bóng tròn","Fuzzy Bubbles bật lò xo",["preset","dễ thương"],"char_spring_pop","pastel","fuzzy_bubbles",{"text1":"Mềm mại dễ thương"}),
 ("p_ukulele_script","Script mùa hè","Style Script sóng chữ, kem",["preset","mùa hè"],"char_wave_in","cream","style_script",{"text1":"Summer vibes","text2":"Skin màu biển"}),
 ("p_sport_skate","Thể thao lướt","Saira Extra Condensed trượt nghiêng",["preset","thể thao"],"char_skate","white_stroke","saira_extra_condensed",{"text1":"TĂNG TỐC"}),
 ("p_jazz_script","Jazz bar","MonteCarlo vàng, lấy nét",["preset","luxury","jazz"],"char_blur","gold","monte_carlo",{"text1":"Late night jazz"}),
 ("p_house_beat","House beat","Lexend Giga tô nền từng từ",["preset","beat"],"word_highlight_seq","white","lexend_giga",{"text1":"FEEL THE BEAT"}),
 ("p_trap_glitch","Trap glitch","Black Ops One cắt lát",["preset","street","mạnh"],"glitch_slice","red_stroke","black_ops_one",{"text1":"NO CAP"}),
 ("p_rock_stamp","Rock poster","Alfa Slab khối, viền đỏ",["preset","rock"],"extrude_grow","red_stroke","alfa_slab_one",{"text1":"ROCK SOLID"}),
 ("p_travel_tag","Nhãn du lịch","Cabin trong hộp xanh, trượt",["preset","du lịch"],"char_slide_left","blue_box","cabin",{"text1":"Mang theo mọi nơi","text2":"Chống trầy khi di chuyển"}),
 ("p_fashion_wide","Thời trang rộng","Zalando Sans Expanded giãn",["preset","thời trang"],"tracking_in","white","zalando_sans_expanded",{"text1":"FALL/WINTER 26"}),
 ("p_motivation","Truyền cảm hứng","Merriweather trồi lấy nét",["preset","truyền cảm hứng"],"word_blur_up","white","merriweather",{"text1":"Đầu tư cho món đồ bạn dùng mỗi ngày"}),
 ("p_ambient_thin","Ambient mảnh","Darker Grotesque hiện mờ",["preset","nhẹ"],"char_fade","thin","darker_grotesque",{"text1":"chậm lại một chút"}),
 ("p_kawaii_stretch","Kawaii","Gluten kéo giãn, hồng",["preset","dễ thương"],"stretch_in","pink_stroke","gluten",{"text1":"Kawaii Skin"}),
 ("p_nabla_3d","Chữ khối màu","Nabla isometric bật",["preset","3d","vui"],"char_spring_pop","white","nabla",{"text1":"3D SKIN"}),
 ("p_shade_poster","Bungee đổ khối","Bungee Shade cuộn xuống",["preset","poster"],"roll_down","white","bungee_shade",{"text1":"MỚI VỀ"}),
 ("p_script_amber","Script hổ phách","Allura kem, gradient sáng",["preset","luxury"],"gradient_shine_chars","cream","allura",{"text1":"Signature Collection"}),
 ("p_hue_holo","Holographic","Anybody cầu vồng từng chữ",["preset","holo"],"hue_chars","white","anybody",{"text1":"HOLO SKIN"}),
]:
    add("text", id, name, desc, tags, anim=anim, look=look, font=font, **extra)

# ---------------- transitions (extra.tsx)
_ANG = {30:"30°",60:"60°",120:"120°",150:"150°",210:"210°",240:"240°",300:"300°",330:"330°"}
for a, lab in _ANG.items():
    add("transition", f"wipe_angle_{a}", f"Quét cứng {lab}", "Quét theo góc chéo – cạnh sắc", ["vừa","quét"], td=0.5)
for a, lab in _ANG.items():
    add("transition", f"wipe_soft_{a}", f"Quét mềm {lab}", "Quét theo góc chéo – biên mờ", ["nhẹ","quét"], td=0.6)
for d, vi in [("down","xuống"),("up","lên"),("right","sang phải"),("left","sang trái")]:
    for n in (4, 7, 12):
        add("transition", f"bars_{d}_{n}", f"{n} thanh quét {vi}", f"{n} thanh nối đuôi nhau lộ cảnh mới", ["vừa","thanh"], td=0.6)
for id, name, desc, tags, td in [
 ("tiles_vertical_6","6 dải dọc cùng lúc","Rèm dọc bản to",["vừa"],0.6),
 ("tiles_vertical_12","12 dải dọc cùng lúc","Rèm dọc mảnh",["vừa"],0.6),
 ("tiles_horizontal_6","6 dải ngang cùng lúc","Rèm ngang bản to",["vừa"],0.6),
 ("tiles_horizontal_12","12 dải ngang cùng lúc","Rèm ngang mảnh",["vừa"],0.6),
 ("iris_heart","Mở trái tim","Dễ thương, cảm ơn khách",["vui","dễ thương"],0.7),
 ("iris_cross","Mở chữ X","Hình học mạnh",["vừa"],0.6),
 ("iris_octagon","Mở bát giác","Hình học, tech",["tech"],0.6),
 ("iris_pentagon","Mở ngũ giác","Hình học",["vừa"],0.6),
 ("iris_oval_h","Mở bầu dục ngang","Mềm, điện ảnh",["nhẹ"],0.6),
 ("iris_oval_v","Mở bầu dục dọc","Hợp khung dọc",["nhẹ"],0.6),
 ("iris_rounded","Mở khung bo tròn","Như mở app",["app","sang"],0.6),
 ("iris_soft","Mở tròn biên mờ","Rất êm",["nhẹ"],0.7),
 ("iris_top","Lan tròn từ trên","Từ mép trên",["vừa"],0.6),
 ("iris_bottom","Lan tròn từ dưới","Từ mép dưới",["vừa"],0.6),
 ("iris_left","Lan tròn từ trái","Từ mép trái",["vừa"],0.6),
 ("iris_right","Lan tròn từ phải","Từ mép phải",["vừa"],0.6),
 ("iris_close_open","Đóng tròn rồi mở","Kiểu phim hoạt hình cũ",["retro","vui"],0.8),
 ("iris_inward","Khép vào giữa","Cảnh mới lấn từ viền vào",["vừa"],0.7),
 ("wave_wipe_down","Quét sóng xuống","Mép lượn sóng, mềm mại",["vui"],0.7),
 ("wave_wipe_right","Quét sóng ngang","Mép lượn sóng",["vui"],0.7),
 ("tear_wipe_down","Xé giấy xuống","Mép răng cưa như xé",["vừa","thủ công"],0.6),
 ("tear_wipe_right","Xé giấy ngang","Mép răng cưa",["vừa","thủ công"],0.6),
 ("liquid_wipe_up","Chất lỏng rút lên","Cảnh cũ rút lên như nước",["vui"],0.7),
 ("blur_slide_down","Trượt xuống nhoè","Cuộn mềm xuống",["nhẹ"],0.6),
 ("blur_slide_left","Trượt trái nhoè","Lướt ngang mềm",["nhẹ"],0.6),
 ("blur_slide_right","Trượt phải nhoè","Lướt ngang mềm",["nhẹ"],0.6),
 ("slide_fade_right","Trượt mờ sang phải","Rất êm",["nhẹ","nhà Lucas"],0.6),
 ("slide_fade_up","Trượt mờ lên","Rất êm, dọc",["nhẹ"],0.6),
 ("slide_fade_down","Trượt mờ xuống","Rất êm, dọc",["nhẹ"],0.6),
 ("dip_red","Nhúng đỏ","Sale, cảnh báo",["mạnh","sale"],0.6),
 ("dip_blue","Nhúng xanh","Tech, thương hiệu",["tech"],0.6),
 ("dip_navy","Nhúng xanh đêm","Sang, tối",["sang"],0.7),
 ("dip_pastel","Nhúng hồng pastel","Dễ thương",["aesthetic"],0.7),
 ("dip_purple","Nhúng tím","Đêm, neon",["neon"],0.6),
 ("pop_in","Bật ra giữa","Cảnh mới bật lò xo",["vui"],0.6),
 ("drop_bounce","Rơi nảy","Cảnh mới rơi từ trên",["vui"],0.7),
 ("zoom_swap","Thu – phóng đổi cảnh","Cũ thu nhỏ, mới phóng ra",["mạnh"],0.6),
 ("swap_3d","Lật cửa 3D","Hai cảnh xoay quanh mép",["3d","sang"],0.7),
 ("tilt_slide","Trượt nghiêng","Đẩy ngang có xoay",["vừa"],0.5),
 ("fly_corner","Bay ra góc","Cảnh cũ bay khỏi khung",["vui"],0.6),
 ("roll_corner","Lăn quanh góc","Xoay quanh góc dưới",["vừa"],0.6),
 ("fall_away","Rơi đi","Cảnh cũ rơi xuống",["vui"],0.7),
 ("unfold","Mở gập","Cảnh mới mở từ trên xuống",["3d"],0.6),
 ("zoom_blur_swap","Zoom nhoè đổi cảnh","Lao vào rồi lộ cảnh mới",["mạnh"],0.5),
 ("swirl","Xoáy","Xoay + phóng + nhoè",["mạnh","vui"],0.6),
 ("rubber_band","Dây thun","Trượt vào có nảy",["vui"],0.6),
 ("shrink_card","Thu thành thẻ bay lên","Như vuốt bỏ app",["app"],0.7),
 ("rise_card","Thẻ mới trồi lên","Cảnh cũ lùi tối",["app","sang"],0.6),
 ("scale_rotate_left","Xoay thu đổi cảnh","Năng động",["mạnh"],0.5),
 ("flip_x_short","Lật dọc nhanh","Lật trước/sau",["3d"],0.5),
 ("fold_up","Gập lên","Cảnh cũ gập như giấy",["3d"],0.6),
 ("pull_back_reveal","Lùi xa lộ cảnh","Cảnh cũ thu nhỏ biến mất",["vừa"],0.7),
 ("push_scale","Đẩy có thu","Đẩy ngang kiểu carousel",["app"],0.6),
 ("chroma_split","Tách màu RGB","Tech, glitch nhẹ",["tech","mạnh"],0.4),
 ("glitch_blocks","Khối glitch","Mảng màu nhiễu",["tech","mạnh"],0.4),
 ("vhs_roll","Cuộn băng VHS","Retro, scanline",["retro"],0.5),
 ("strobe","Chớp đen trắng","Rất mạnh, theo drop",["mạnh","beat"],0.4),
 ("flash_quick","Chớp trắng nhanh","Cắt theo beat",["beat"],0.3),
 ("light_leak_cool","Rò sáng lạnh","Xanh tím, tech",["cinematic","lạnh"],0.9),
 ("light_leak_rainbow","Rò sáng cầu vồng","Lăng kính, vui",["vui"],0.9),
 ("light_leak_red","Rò sáng đỏ cam","Ấm, phim",["cinematic","ấm"],0.9),
 ("prism","Lăng kính đổi màu","Đổi hue khi chuyển",["holo"],0.6),
 ("film_roll","Cuộn phim","Kéo phim dọc có lỗ răng",["retro","film"],0.6),
 ("scanline_wipe","Quét tia sáng","Máy quét tech",["tech"],0.6),
 ("bokeh_flash","Bokeh loé","Đốm sáng bay",["sang"],0.8),
 ("sparkle_burst","Bung lấp lánh","Khoe thành phẩm",["sang","reveal"],0.7),
 ("luma_dissolve","Hoà tan sáng","Loé sáng giữa hai cảnh",["nhẹ"],0.7),
 ("sepia_dissolve","Hoà tan sepia","Hoài niệm",["retro"],0.8),
 ("contrast_dissolve","Hoà tan tương phản","Gắt, kịch tính",["kịch tính"],0.6),
 ("blur_heavy","Nhoè đậm","Mờ hẳn rồi rõ",["nhẹ"],0.6),
 ("glow_dissolve","Hoà tan phát sáng","Mơ màng",["sang"],0.8),
 ("pixel_blocks","Ô vuông ngẫu nhiên","Lộ cảnh theo từng ô",["tech","vui"],0.7),
 ("tiles_clock","Lưới quét đồng hồ","Mỗi ô quét kim đồng hồ",["vui"],0.7),
 ("curtain_wave","Rèm sóng mở","Mở rèm từ giữa, mép lượn",["sang"],0.8),
 ("band_diagonal","Dải chéo mở rộng","Từ đường chéo lan ra",["vừa"],0.6),
 ("shutter_close","Đóng cửa chớp","Hai nửa đen đóng mở",["cinematic"],0.6),
 ("zoom_into_dot","Thu vào chấm","Cảnh cũ thu thành chấm",["vui","retro"],0.8),
 ("slide_stack_up","Chồng lên từ dưới","Cảnh mới phủ có bóng",["app"],0.6),
 ("whip_diag","Lia chéo nhanh","Năng lượng cao",["mạnh"],0.35),
 ("spin_blur_cw","Xoay nhoè","Xoay 90° có nhoè",["mạnh"],0.5),
 ("ripple","Gợn sóng","Như mặt nước",["nhẹ"],0.7),
 ("shake_whip","Lia rung","Lia ngang có rung",["mạnh"],0.4),
]:
    add("transition", id, name, desc, tags, td=td)

# ---------------- camera (extra.tsx)
for id, name, desc, tags in [
 ("push_in_ease_in","Đẩy vào tăng tốc","Chậm rồi nhanh dần",["vừa"]),
 ("push_in_linear_strong","Đẩy vào đều mạnh","Đẩy đều tay, rõ",["vừa"]),
 ("push_in_s_curve","Đẩy vào chữ S","Êm đầu, êm cuối",["nhẹ"]),
 ("push_in_late","Đẩy vào cuối cảnh","Giữ rồi mới đẩy",["vừa"]),
 ("push_in_early","Đẩy vào đầu cảnh","Đẩy ngay rồi giữ",["vừa"]),
 ("pull_out_ease_in","Kéo ra tăng tốc","Chậm rồi lùi nhanh",["vừa"]),
 ("pull_out_s_curve","Kéo ra chữ S","Lùi êm",["nhẹ"]),
 ("pull_out_late","Kéo ra cuối cảnh","Giữ rồi lùi",["vừa"]),
 ("push_pan_left","Đẩy + lia trái","Vừa tiến vừa lia",["sang"]),
 ("push_pan_right","Đẩy + lia phải","Vừa tiến vừa lia",["sang"]),
 ("push_pan_up","Đẩy + lia lên","Khoe từ dưới lên",["sang"]),
 ("push_pan_down","Đẩy + lia xuống","Từ trên xuống",["sang"]),
 ("pull_pan_left","Lùi + lia trái","Mở toàn cảnh",["sang"]),
 ("pull_pan_right","Lùi + lia phải","Mở toàn cảnh",["sang"]),
 ("pull_pan_up","Lùi + lia lên","Mở toàn cảnh",["sang"]),
 ("pull_pan_down","Lùi + lia xuống","Mở toàn cảnh",["sang"]),
 ("drift_diag_tl","Trôi chéo lên trái","Trôi tự nhiên",["nhẹ"]),
 ("drift_circle","Trôi vòng tròn","Lơ lửng quanh tâm",["nhẹ"]),
 ("drift_figure8","Trôi hình số 8","Lơ lửng tự nhiên",["nhẹ"]),
 ("drift_wander","Trôi ngẫu nhiên","Như cầm gimbal",["nhẹ","vlog"]),
 ("drift_sway","Đung đưa ngang","Nhẹ nhàng",["nhẹ"]),
 ("drift_bob","Nhấp nhô","Như đang bước",["nhẹ"]),
 ("roll_left_push","Đẩy + nghiêng trái","Năng động",["vừa"]),
 ("roll_right_push","Đẩy + nghiêng phải","Năng động",["vừa"]),
 ("roll_left_pull","Lùi + thẳng lại (trái)","Ổn định khung",["vừa"]),
 ("roll_right_pull","Lùi + thẳng lại (phải)","Ổn định khung",["vừa"]),
 ("spin_slow_zoom","Xoay chậm + zoom","Hút mắt",["vừa"]),
 ("rotate_snap_45","Bẻ góc 45°","Bất ngờ giữa cảnh",["mạnh"]),
 ("rotate_tick","Xoay từng nấc","Như kim đồng hồ",["beat"]),
 ("barrel_roll","Lộn vòng 360","Cú xoay giữa cảnh",["mạnh"]),
 ("tilt_3d_up","Ngửa 3D","Phối cảnh ngửa lên",["3d"]),
 ("pan_3d_left","Lia 3D trái","Xoay phối cảnh",["3d","sang"]),
 ("pan_3d_right","Lia 3D phải","Xoay phối cảnh",["3d","sang"]),
 ("crane_up","Cẩu lên","Máy nâng lên cao",["cinematic"]),
 ("crane_down","Cẩu xuống","Máy hạ xuống",["cinematic"]),
 ("dolly_side","Dolly ngang","Ray trượt ngang có phối cảnh",["cinematic","3d"]),
 ("orbit_slow","Quay quanh chậm","Khoe sản phẩm nhẹ",["sang","3d"]),
 ("orbit_tilt","Quay quanh + ngửa","Khoe sản phẩm",["sang","3d"]),
 ("flip_reveal_x","Lật vào dọc","Cảnh lật lên từ dưới",["3d","reveal"]),
 ("flip_reveal_y","Lật vào ngang","Cảnh mở như cửa",["3d","reveal"]),
 ("perspective_pull","Lùi phối cảnh","Lùi + ngửa",["3d"]),
 ("tabletop","Góc mặt bàn","Nhìn nghiêng mặt bàn",["3d","sản phẩm"]),
 ("car_ride","Rung xe chạy","Ngồi trong xe",["vlog"]),
 ("helicopter","Rung trực thăng","Rung tần số cao",["mạnh"]),
 ("drunk_sway","Chao đảo","Say, mơ hồ",["vui"]),
 ("boat_rock","Lắc thuyền","Bập bềnh",["nhẹ"]),
 ("wind_sway","Gió lay","Nghiêng nhẹ theo gió",["nhẹ"]),
 ("jolt_start","Giật đầu cảnh","Va chạm khi vào cảnh",["mạnh"]),
 ("jolt_end","Giật cuối cảnh","Va chạm khi hết cảnh",["mạnh"]),
 ("aftershock","Dư chấn","Rung tắt dần",["mạnh"]),
 ("tremor_build","Rung tăng dần","Hồi hộp trước drop",["kịch tính"]),
 ("bump_beats","Rung theo beat","Rung ngắn mỗi nhịp",["beat"]),
 ("pulse_120bpm","Phập 120 BPM","Phập theo nhạc 120",["beat"]),
 ("pulse_90bpm","Phập 90 BPM","Phập theo nhạc 90",["beat"]),
 ("double_pulse","Phập đôi","Hai nhịp sát nhau",["beat"]),
 ("triple_step_in","3 nấc zoom vào","Nhấn 3 lần",["beat"]),
 ("step_in_4","4 nấc zoom vào","Nhấn 4 lần",["beat"]),
 ("step_out_4","4 nấc zoom ra","Lùi 4 lần",["beat"]),
 ("kick_snare","Kick + snare","Phập kick, nghiêng snare",["beat"]),
 ("zoom_bounce_elastic","Zoom dây thun","Vào cảnh nảy đàn hồi",["vui"]),
 ("zoom_jitter_beat","Zoom rung beat","Phập + rung",["beat","mạnh"]),
 ("pump_and_drift","Phập + trôi","Phập nhẹ trong lúc lia",["beat"]),
 ("snap_zoom_out","Bật lùi","Vào cảnh bằng cú lùi nhanh",["mạnh"]),
 ("snap_in_hold_out","Chớp vào – giữ – ra","Nhấn chi tiết giữa cảnh",["vừa"]),
 ("crash_zoom_tl","Crash zoom góc trên","Giật vào góc trên trái",["mạnh"]),
 ("crash_zoom_br","Crash zoom góc dưới","Giật vào góc dưới phải",["mạnh"]),
 ("double_crash","Crash zoom 2 lần","Hai cú giật",["mạnh"]),
 ("zoom_punch_rotate","Punch + xoay","Nhấn có xoay nhẹ",["mạnh"]),
 ("whip_out_left","Lia thoát trái","Kết cảnh bằng lia nhanh",["mạnh"]),
 ("whip_in_left","Lia vào từ phải","Vào cảnh bằng lia",["mạnh"]),
 ("rack_focus_mid","Mất nét giữa cảnh","Kéo nét qua lại",["cinematic"]),
 ("blur_breathe","Nét thở","Nét – mờ – nét",["aesthetic"]),
 ("blur_pulse_beat","Nhoè theo beat","Mờ chớp theo nhịp",["beat"]),
 ("defocus_end","Mất nét cuối cảnh","Kết mềm",["nhẹ"]),
 ("motion_blur_pan","Lia có nhoè","Lia ngang nhanh",["vừa"]),
 ("zoom_blur_in","Zoom nhoè vào","Lao vào cuối cảnh",["mạnh"]),
 ("soft_glow_push","Đẩy + sáng dần","Mơ màng, outro",["sang"]),
 ("dream_drift_blur","Trôi mơ màng","Mờ nhẹ + trôi",["aesthetic"]),
 ("stutter_steps","Zoom giật cục","Stop-motion",["vui"]),
 ("strobe_zoom","Zoom chớp sáng","Club, beat",["beat","mạnh"]),
 ("flash_push","Loé sáng + đẩy","Vào cảnh bằng chớp",["vừa"]),
 ("exposure_rise","Sáng dần","Mở mắt, bình minh",["nhẹ"]),
 ("fade_in_black","Hiện từ đen","Mở video",["nhẹ"]),
 ("fade_out_black","Tắt về đen","Kết video",["nhẹ"]),
 ("bw_to_color","Đen trắng → màu","Hồi sinh màu",["reveal"]),
 ("color_to_bw","Màu → đen trắng","Hoài niệm",["retro"]),
 ("reveal_blur_zoom","Lộ từ mờ + thu","Mở cảnh điện ảnh",["cinematic"]),
 ("reveal_slide_up","Trồi lên vào cảnh","Như mở app",["app"]),
 ("reveal_drop","Rơi vào cảnh","Rơi có nảy",["vui"]),
 ("reveal_scale_pop","Bật vào cảnh","Phóng có nảy",["vui"]),
 ("reveal_rotate_in","Xoay vào cảnh","Năng động",["mạnh"]),
 ("exit_slide_up","Trượt lên thoát","Kết như vuốt",["app"]),
 ("exit_shrink","Thu nhỏ thoát","Kết vui",["vui"]),
 ("exit_rotate_out","Xoay thoát","Kết mạnh",["mạnh"]),
 ("wobble_skew","Lắc méo","Vui, hoạt hình",["vui"]),
 ("jelly","Thạch rung","Nảy như thạch mỗi nhịp",["vui","beat"]),
 ("squash_beat","Nén theo beat","Nén giãn mỗi nhịp",["beat","vui"]),
 ("keystone_left","Nghiêng phối cảnh trái","3D nhẹ",["3d"]),
 ("keystone_right","Nghiêng phối cảnh phải","3D nhẹ",["3d"]),
 ("swing_pendulum","Con lắc","Đung đưa như treo",["vui"]),
 ("spiral_in","Xoắn vào","Đẩy vào có xoay",["vừa"]),
 ("spiral_out","Xoắn ra","Lùi ra có xoay về thẳng",["vừa"]),
 ("push_in_bounce","Đẩy vào nảy","Vào cảnh có nảy nhẹ",["vui"]),
 ("pull_out_bounce","Lùi ra nảy","Lùi có nảy nhẹ",["vui"]),
 ("float_tilt","Lơ lửng 3D","Nghiêng nhẹ hai trục",["sang","3d"]),
]:
    add("camera", id, name, desc, tags)

# ---------------- grades (extra.tsx)
for id, name, desc, tags in [
 ("portra_160","Portra 160","Phim da đẹp, rất dịu",["film","giữ màu skin"]),
 ("portra_800","Portra 800","Phim ấm, hạt nhẹ",["film","ấm"]),
 ("kodak_gold","Kodak Gold","Vàng ấm kiểu phim du lịch",["film","ấm"]),
 ("ultramax","Ultramax","Phim bão hoà, ấm",["film"]),
 ("ektachrome","Ektachrome","Phim dương bản, xanh trong",["film","lạnh"]),
 ("fuji_400h","Fuji 400H","Pastel xanh bạc hà, cưới",["film","aesthetic"]),
 ("fuji_c200","Fuji C200","Xanh lá nhẹ, hạt phim",["film"]),
 ("eterna","Eterna","Phim điện ảnh Fuji, ít màu",["film","cinematic"]),
 ("classic_neg","Classic Neg","Âm bản cổ điển, xanh – cam",["film"]),
 ("nostalgic_neg","Nostalgic Neg","Ấm hoài niệm, vignette",["film","retro"]),
 ("provia","Provia","Chuẩn, trung tính",["film","giữ màu skin"]),
 ("astia","Astia","Mềm, da đẹp",["film","giữ màu skin"]),
 ("acros","Acros","Đen trắng mịn có hạt",["bw","film"]),
 ("ilford_delta","Ilford Delta","Đen trắng tương phản cao",["bw","film"]),
 ("ilford_panf","Ilford Pan F","Đen trắng sáng, mịn",["bw","film"]),
 ("lomo_purple","LomoChrome Purple","Lá cây hoá tím",["film","mạnh"]),
 ("cinestill_50d","CineStill 50D","Ban ngày, trong trẻo",["film","sáng"]),
 ("agfa_ultra","Agfa Ultra","Đỏ rực, bão hoà",["film","mạnh"]),
 ("kodak_vision","Kodak Vision3","Màu phim điện ảnh",["film","cinematic"]),
 ("technicolor","Technicolor","Rực rỡ kiểu phim cổ",["cinematic","mạnh"]),
 ("western_dust","Viễn Tây bụi","Vàng nâu, khô",["cinematic","ấm"]),
 ("heist_cool","Phi vụ lạnh","Xanh thép, căng",["cinematic","lạnh"]),
 ("romcom_warm","Rom-com","Hồng ấm, ngọt ngào",["cinematic","ấm"]),
 ("horror_green","Kinh dị xanh","Xanh bệnh, tối",["cinematic","tối"]),
 ("thriller_steel","Thriller thép","Ít màu, xanh xám",["cinematic","lạnh"]),
 ("war_desat","Chiến tranh","Bạc màu, gai góc",["cinematic","kịch tính"]),
 ("musical_pop","Nhạc kịch","Hồng – xanh rực rỡ",["cinematic","vui"]),
 ("space_cold","Vũ trụ lạnh","Xanh đêm, sci-fi",["cinematic","tech"]),
 ("dystopia_yellow","Dystopia vàng","Vàng bệnh, tương lai u ám",["cinematic"]),
 ("summer_film","Phim mùa hè","Vàng cam nắng",["cinematic","ấm"]),
 ("indie_faded","Indie bạc màu","Tím nhạt, phim độc lập",["film","aesthetic"]),
 ("anime_bright","Anime sáng","Trời xanh, nắng vàng",["aesthetic","sáng"]),
 ("k_drama_soft","K-drama","Hồng nhạt, mềm, sáng",["aesthetic","giữ màu skin"]),
 ("hk_neon","Neon Hồng Kông","Xanh lá – hồng đêm",["cinematic","tối"]),
 ("nordic_noir","Nordic noir","Xanh xám Bắc Âu",["cinematic","lạnh"]),
 ("bollywood_rich","Bollywood","Cam hồng đậm đà",["cinematic","mạnh"]),
 ("dawn_pink","Bình minh hồng","Hồng cam sớm mai",["ấm"]),
 ("morning_mist","Sương sớm","Mờ sương, sáng",["sáng","nhẹ"]),
 ("noon_bright","Trưa nắng","Sáng gắt, rõ",["sáng"]),
 ("overcast","Trời âm u","Xám dịu",["lạnh"]),
 ("storm","Bão","Tối, xanh đen",["tối","kịch tính"]),
 ("after_rain","Sau mưa","Xanh tươi, ẩm",["tự nhiên"]),
 ("dusk_purple","Chạng vạng tím","Tím – cam",["ấm"]),
 ("twilight","Hoàng hôn xanh","Xanh đậm – cam",["cinematic"]),
 ("night_sodium","Đèn đường","Cam đèn natri",["tối","ấm"]),
 ("candlelight","Ánh nến","Cam ấm, tối",["ấm","tối"]),
 ("snow_day","Ngày tuyết","Trắng xanh, sáng",["lạnh","sáng"]),
 ("foggy","Sương mù","Mờ đục",["nhẹ"]),
 ("spring_bloom","Xuân","Hồng – xanh non",["aesthetic"]),
 ("summer_heat","Hạ","Vàng nóng",["ấm"]),
 ("autumn_leaf","Thu","Cam đỏ lá",["ấm"]),
 ("winter_frost","Đông","Xanh băng",["lạnh"]),
 ("space_gray","Space Gray","Xám không gian – máy xám",["giữ màu skin","tech"]),
 ("starlight","Starlight","Vàng ánh sao – máy Starlight",["giữ màu skin","sang"]),
 ("midnight_blue","Midnight","Xanh đêm – máy Midnight",["tối","sang"]),
 ("rose_gold","Rose Gold","Vàng hồng",["sang","aesthetic"]),
 ("sierra_blue","Sierra Blue","Xanh xám nhạt",["sang"]),
 ("deep_purple","Deep Purple","Tím sâu",["sang"]),
 ("graphite","Graphite","Than chì, ít màu",["tech"]),
 ("champagne","Champagne","Vàng champagne",["luxury"]),
 ("pearl","Ngọc trai","Trắng óng, mềm",["luxury","sáng"]),
 ("obsidian","Obsidian","Đen sâu, tương phản",["tối","luxury"]),
 ("chrome_cool","Chrome lạnh","Kim loại sáng",["tech"]),
 ("copper","Đồng đỏ","Ấm kim loại",["ấm"]),
 ("bronze","Đồng thau","Nâu kim loại",["ấm","retro"]),
 ("jade","Ngọc bích","Xanh ngọc",["aesthetic"]),
 ("sapphire","Sapphire","Xanh lam đậm",["sang"]),
 ("ruby","Ruby","Đỏ đậm",["sang"]),
 ("creamy","Kem sữa","Kem ấm, mềm",["aesthetic"]),
 ("honey","Mật ong","Vàng mật",["ấm"]),
 ("latte","Latte","Nâu sữa café",["aesthetic","ấm"]),
 ("matcha","Matcha","Xanh trà",["aesthetic"]),
 ("oat","Yến mạch","Be nhạt, tối giản",["aesthetic","tối giản"]),
 ("mocha","Mocha","Nâu đậm café",["ấm","tối"]),
 ("berry","Berry","Hồng tím quả mọng",["aesthetic"]),
 ("citrus","Citrus","Vàng chanh tươi",["tươi"]),
 ("cotton_candy","Kẹo bông","Hồng – xanh pastel",["aesthetic","dễ thương"]),
 ("bubblegum","Bubblegum","Hồng kẹo",["dễ thương"]),
 ("lilac","Tử đinh hương","Tím nhạt",["aesthetic"]),
 ("sky_pop","Trời xanh","Xanh trời tươi",["sáng"]),
 ("coral","San hô","Cam hồng",["ấm"]),
 ("butter","Bơ","Vàng bơ nhạt",["ấm","sáng"]),
 ("mint_cream","Kem bạc hà","Bạc hà nhạt",["aesthetic"]),
 ("clean_feed","Feed sạch","Rõ, sáng, giữ màu thật",["giữ màu skin","nhà Lucas"]),
 ("pink_blue_duo","Duotone hồng – xanh","Hai màu pop",["duotone"]),
 ("teal_magenta_duo","Duotone teal – magenta","Hai màu neon",["duotone"]),
 ("navy_peach_duo","Duotone navy – đào","Hai màu dịu",["duotone"]),
 ("black_lime_duo","Duotone đen – chanh","Hai màu street",["duotone"]),
 ("violet_yellow_duo","Duotone tím – vàng","Hai màu đối lập",["duotone"]),
 ("cyan_red_duo","Duotone cyan – đỏ","Hai màu 3D",["duotone"]),
 ("brown_cream_duo","Duotone nâu – kem","Hai màu cổ",["duotone","retro"]),
 ("mono_blue","Đơn sắc xanh","Một màu xanh",["duotone"]),
 ("infrared","Hồng ngoại","Lá hoá hồng",["mạnh"]),
 ("thermal","Tông ảnh nhiệt","Phủ dải tím – đỏ – vàng kiểu camera nhiệt",["mạnh","tech"]),
 ("night_vision","Nhìn đêm","Xanh lá quân sự",["tech"]),
 ("xray","X-quang","Âm bản xanh",["tech"]),
 ("halation","Halation","Viền sáng đỏ của phim",["film","cinematic"]),
 ("dream_glow","Phát sáng mơ","Sáng mềm giữa khung",["aesthetic"]),
 ("hdr_soft","HDR mềm","Rõ chi tiết, không gắt",["giữ màu skin"]),
 ("bloom_warm","Bloom ấm","Quầng sáng ấm",["ấm","sang"]),
 ("sunrise_gold","Bình minh vàng","Vàng cam sáng sớm",["ấm"]),
 ("sea_glass","Thuỷ tinh biển","Xanh ngọc nhạt, mát",["aesthetic","lạnh"]),
 ("velvet_red","Nhung đỏ","Đỏ rượu, sang",["luxury","tối"]),
 ("ash_gray","Xám tro","Gần đơn sắc, tối giản",["tối giản"]),
 ("teal_orange_soft","Teal & Orange nhẹ","Điện ảnh nhưng giữ da",["cinematic","giữ màu skin"]),
]:
    add("grade", id, name, desc, tags)

# ---------------- edit recipes (third batch): new Mixkit genres × the new transitions, grades, cameras and text
MK3 = dict(tech_house="mk_130", gimme_groove="mk_872", one_more_dance="mk_288", off_my_mind="mk_1210", i_do="mk_1001",
           island_beat="mk_250", funkee="mk_1140", karma="mk_1183", techno_fest="mk_124", heartbeat_pop="mk_1000",
           sports_hl="mk_51", dirty_thinkin="mk_989", carry_on="mk_1091", ko="mk_1068", games="mk_706",
           min_techno="mk_162", happy_times="mk_158", sounds_good="mk_1077", driving_amb="mk_32", hiphop02="mk_738",
           raising="mk_34", dreaming_big="mk_31", happy_home="mk_801", tears_joy="mk_839", cbpd="mk_400",
           keep_walking="mk_963", night_sky="mk_970", villa="mk_339", summer_fun="mk_13", forest_walk="mk_607",
           ukulele="mk_1072", oh_lord="mk_200", playground="mk_12", park="mk_529", complicated="mk_281",
           need_speed="mk_369", trap_hamza="mk_267", basketball="mk_349", thunder="mk_318", midnight_funk="mk_1147",
           life_dream="mk_837", disco="mk_935", follow_home="mk_350", me_and_you="mk_851", bopper="mk_1131",
           special="mk_1087", funky_triplets="mk_1141", dry_gin="mk_868", year2001="mk_860", house_fest="mk_113",
           gear="mk_180", lets_move="mk_836", house_vibes="mk_129", trance_morning="mk_123", beautiful_dream="mk_493",
           latin_lovers="mk_39", upbeat_jazz="mk_644", romantic01="mk_752", you_got_jazz="mk_528", young_trizzy="mk_416",
           greed="mk_404", head_bang="mk_357", long_road="mk_52", proud="mk_1117", punked="mk_47", sports_rock="mk_78",
           a_game="mk_777", golden_storm="mk_470", infected="mk_157", higher="mk_1012", courage="mk_468",
           winter_wind="mk_502", thinking="mk_234", swing="mk_526", lonely_bar="mk_518", new_york="mk_427",
           spirit_woods="mk_139", cyber_city="mk_140", smooth_med="mk_324", opalescent="mk_593", rest_now="mk_584")
COIN, LVL, SHUT, PUNCH, SWOOSH, BASS, LASER = "mk_2069.mp3", "mk_2059.mp3", "mk_1438.mp3", "mk_2155.mp3", "mk_2627.mp3", "mk_2299.mp3", "mk_1467.mp3"
# street / hip-hop / trap
R("hiphop_cypher","Cypher hip-hop","Lia rung, chữ trap glitch, rung theo beat",["hip-hop","street"],"quick","shake_whip","black_lime_duo","bump_beats",MK3["hiphop02"],[("glitch_slice","DÁN SKIN"),("word_zoom_through","CHUẨN CHỈ")],td=0.4)
R("hiphop_mixtape","Mixtape","Bảng lật kiểu bìa đĩa, VHS cuộn",["hip-hop","retro"],"steady","vhs_roll","nostalgic_neg","drift_wander",MK3["cbpd"],[("split_flap","TRACK 01 · SKIN"),("split_flap","TRACK 02 · DÁN"),("split_flap","TRACK 03 · XONG"),("sticker_slap","Side B")],td=0.5)
R("trap_dark_drop","Trap tối","Tối obsidian, rung tăng dần rồi crash zoom",["trap","tối","mạnh"],"build","strobe","obsidian",["tremor_build","double_crash"],MK3["greed"],[("smoke_in","Chờ đã…"),("word_zoom_through","DROP!")],td=0.35,sfx=[[4.8,BASS]])
R("trap_money","Trap tiền về","Tiếng xu, tô từng từ, zoom rung",["trap","bán hàng"],"fast","glitch_blocks","punchy","zoom_jitter_beat",MK3["young_trizzy"],[("word_highlight_seq","Giá hời quá trời"),("heartbeat_text","390K")],td=0.35,sfx=[[0.3,COIN],[6.5,COIN]])
R("street_graffiti","Graffiti","Xé giấy, nhiều màu, xoay vào",["street","vui"],"quick","tear_wipe_right","hk_neon","roll_right_push",MK3["thunder"],[("spin_in_2d","Street Skin"),("letter_colors","Đủ màu đủ kiểu")],td=0.5)
R("hiphop_basketball","Bóng rổ","Phập 120 BPM, chữ lướt nghiêng",["hip-hop","thể thao"],"fast","whip_diag","sky_pop","pulse_120bpm",MK3["basketball"],[("char_skate","ĐẬP RỔ!"),("bounce_line","Ghi điểm với skin mới")],td=0.35)
R("trap_glitch_red","Trap đỏ","Duotone cyan–đỏ, tách màu RGB",["trap","tech"],"quick","chroma_split","cyan_red_duo","zoom_punch_rotate",MK3["complicated"],[("chromatic_settle","RED ALERT"),("glitch_slice","Skin chống trầy")],td=0.4,sfxCuts="syn_glitch.mp3")
R("hiphop_night_ride","Đêm lượn phố","Rung xe, đèn đường, neon vẽ nét",["hip-hop","tối"],"steady","light_leak_red","night_sodium","car_ride",MK3["night_sky"],[("neon_draw","Night Ride"),("word_blur_up","Skin Midnight lên đèn")],td=0.8)
R("trap_speed","Need for speed","Lia nhanh, vạch thanh quét, rung xe",["trap","năng lượng"],"rapid","bars_right_7","heist_cool","car_ride",MK3["need_speed"],[("char_skate","TĂNG TỐC")],td=0.35,sfxCuts=SWOOSH)
R("trap_head_bang","Head bang","Nén theo beat, chớp trắng",["trap","beat"],"fast","flash_quick","punchy","squash_beat",MK3["head_bang"],[("word_cycle","Dán – Miết – Xong – Chất")],td=0.3)
# funk / disco
R("funk_disco_ball","Disco","Bokeh loé, hồng tím, ký tự nhiều màu",["funk","vui"],"quick","bokeh_flash","berry","pulse_120bpm",MK3["disco"],[("letter_colors","Disco Skin"),("hue_chars","Lấp lánh cả đêm")],td=0.6)
R("funk_groove_walk","Groove đi dạo","Nhấp nhô bước chân, trượt nghiêng",["funk","vlog"],"steady","tilt_slide","kodak_gold","drift_bob",MK3["gimme_groove"],[("words_alternate","Groovy từng bước"),("sticker_slap","Funky!")],td=0.5)
R("funk_70s_split","Funk 70s","Rèm sóng, bóng retro, màu Ultramax",["funk","retro"],"steady","curtain_wave","ultramax","boat_rock",MK3["funkee"],[("extrude_grow","FUNKY"),("squash_bounce","Since 1970")],td=0.8,layout=["grain"])
R("funk_triplets","Ba nhịp funk","3 nấc zoom, tô nền từng từ",["funk","beat"],"wave","cut","warm_contrast","triple_step_in",MK3["funky_triplets"],[("word_highlight_seq","Một hai ba dán")])
R("funk_gin_bar","Quầy bar","Màu mocha, lấy nét từng ký tự, chậm",["funk","sang"],"calm","glow_dissolve","mocha","drift_circle",MK3["dry_gin"],[("char_blur","Dry Gin Edition")],td=0.8)
R("funk_2001","Năm 2001","Y2K digicam, ô vuông ngẫu nhiên",["funk","y2k"],"quick","pixel_blocks","y2k_digicam","stutter_steps",MK3["year2001"],[("split_flap","Y2K · 2001"),("pop_stroke","Retro chất")],td=0.6)
R("funk_midnight","Funk nửa đêm","Đêm xanh, rò sáng lạnh, trôi",["funk","tối"],"steady","light_leak_cool","midnight_blue","dream_drift_blur",MK3["midnight_funk"],[("gradient_shine_chars","Midnight Funk")],td=0.8)
R("disco_life_dream","Life is a dream","Kẹo bông pastel, bong bóng sáng, trôi",["pop","aesthetic"],"steady","bokeh_flash","cotton_candy","drift_figure8",MK3["life_dream"],[("char_wave_in","Mộng mơ một chút"),("pill_expand","Skin Pastel")],td=0.8)
# house / edm / techno
R("house_fest","Lễ hội house","Phập kick–snare, quét tia sáng, chớp",["house","beat"],"fast","scanline_wipe","drive_neon","kick_snare",MK3["house_fest"],[("word_stretch","HOUSE FEST"),("vertical_ticker","Dán Miết Xong")],td=0.4)
R("house_gear","Bánh răng","12 thanh quét, phập đôi, chrome",["house","tech"],"fast","bars_down_12","chrome_cool","double_pulse",MK3["gear"],[("tunnel_in","GEAR UP")],td=0.5,sfxCuts="mk_2857.mp3")
R("house_lets_move","Let's move","Chồng thẻ app, zoom dây thun",["house","năng lượng"],"quick","slide_stack_up","vibrant_pop","zoom_bounce_elastic",MK3["lets_move"],[("word_fall","Chuyển động thôi!"),("box_outline_draw","Skin mới")],td=0.6)
R("techno_minimal","Techno tối giản","Đơn sắc xanh, 4 nấc zoom, chữ mono",["techno","tối giản"],"steady","tiles_vertical_12","mono_blue","step_in_4",MK3["min_techno"],[("char_flip_x","MINIMAL"),("box_outline_draw","0.2 MM")],td=0.6)
R("techno_fest","Techno fest","Strobe, zoom chớp sáng, tách màu",["techno","mạnh"],"rapid","strobe","cyberpunk","strobe_zoom",MK3["techno_fest"],[("chromatic_settle","TECHNO")],td=0.3)
R("edm_golden_storm","Bão vàng","Champagne, bung lấp lánh, crash zoom",["edm","sang"],"build","sparkle_burst","champagne","crash_zoom_mid",MK3["golden_storm"],[("char_from_center","GOLDEN"),("gradient_shine_chars","Lucas Skin")],td=0.5)
R("edm_infected","Trance tốc độ","Xoay nhoè, holographic, phập",["edm","trance"],"rapid","spin_blur_cw","holo","beat_pulse_fast",MK3["infected"],[("hue_chars","TRANCE MODE")],td=0.4)
R("edm_higher","Lên cao hơn","Cẩu lên, rò sáng cầu vồng",["edm","truyền cảm hứng"],"build","light_leak_rainbow","anime_bright","crane_up",MK3["higher"],[("plane_rise","Take it higher"),("word_zoom_through","LUCAS")],td=0.6)
R("edm_a_game","Game on","Âm game, ô vuông, chữ LED",["edm","game"],"fast","pixel_blocks","ice_tech","zoom_jitter_beat",MK3["a_game"],[("char_flip_x","LEVEL UP"),("sticker_slap","+1 Skin")],td=0.5,sfx=[[0.4,LVL]])
R("house_tech_vibes","Tech house","Xanh thép, đẩy + lia, nhãn xanh",["house","tech"],"steady","push_scale","tech_clean",["push_pan_left","push_pan_right"],MK3["tech_house"],[("char_slide_left","Tech House Skin"),("word_box_cascade","Mỏng · nhẹ · bền")])
R("trance_morning","Trance buổi sáng","Sương sớm, quét mềm góc, trôi",["trance","nhẹ"],"calm","wipe_soft_60","morning_mist","drift_wander",MK3["trance_morning"],[("char_fade","sáng nay dán skin")],td=0.8)
R("edm_courage","Can đảm","Rò sáng đỏ, đẩy tăng tốc, khối 3D",["edm","kịch tính"],"build","zoom_blur_swap","kodak_vision","push_in_ease_in",MK3["courage"],[("shadow_lift","Dám khác biệt"),("extrude_grow","LUCAS")],td=0.5)
# jazz / lounge / luxury
R("jazz_late_night","Jazz khuya","Ánh nến, script vàng, dissolve dài",["jazz","luxury"],"calm","glow_dissolve","candlelight","orbit_slow",MK3["romantic01"],[("char_blur","Late night jazz"),("mirror_reflect","Lucas Atelier")],td=1.0)
R("jazz_latin","Latin lovers","Hoàng hôn tím, rèm sóng, đung đưa",["jazz","ấm"],"steady","curtain_wave","dusk_purple","drift_sway",MK3["latin_lovers"],[("word_blur_up","Một chút lãng mạn"),("gradient_shine_chars","Skin Rose Gold")],td=0.8)
R("jazz_upbeat","Jazz vui","Kem sữa, ký tự lò xo, quét sóng",["jazz","vui"],"quick","wave_wipe_right","creamy","zoom_bounce_elastic",MK3["upbeat_jazz"],[("char_spring_pop","Vui như jazz"),("squash_bounce","Dán là mê")],td=0.6)
R("lounge_new_york","New York","Đêm thành phố, dolly ngang, chữ phản chiếu",["lounge","sang"],"steady","band_diagonal","twilight","dolly_side",MK3["new_york"],[("mirror_reflect","New York Edition"),("char_from_center","MIDNIGHT")],td=0.6)
R("lounge_winter","Gió đông","Đông băng, mất nét giữa cảnh",["lounge","lạnh"],"calm","blur_heavy","winter_frost","rack_focus_mid",MK3["winter_wind"],[("smoke_in","Mùa đông ấm áp")],td=0.8)
R("lounge_bar","Quầy bar vắng","Noir xanh, thu vào chấm, chữ khói",["lounge","bw"],"calm","zoom_into_dot","nordic_noir","push_in_s_curve",MK3["lonely_bar"],[("smoke_in","Một mình với chiếc MacBook")],td=0.9)
R("lux_pearl","Ngọc trai","Ngọc trai, mở bầu dục, chữ phát sáng",["luxury","sáng"],"calm","iris_oval_v","pearl","soft_glow_push",MK3["thinking"],[("char_blur","Pearl White"),("char_fade","Tinh khôi")],td=0.9)
R("lux_obsidian","Obsidian","Đen sâu, cửa chớp, serif kem",["luxury","tối"],"steady","shutter_close","obsidian","pan_3d_left",MK3["romantic01"],[("char_from_center","OBSIDIAN"),("split_halves","Black Edition")],td=0.6)
R("lux_champagne_toast","Nâng ly","Champagne, bokeh, quay quanh",["luxury","ấm"],"calm","bokeh_flash","champagne","orbit_tilt",MK3["swing"],[("gradient_shine_chars","Cheers to new skin")],td=0.9)
R("lux_sapphire","Sapphire","Xanh sapphire, lật cửa 3D, lia 3D",["luxury","tech"],"steady","swap_3d","sapphire","pan_3d_right",MK3["beautiful_dream"],[("char_flip_x","SAPPHIRE"),("word_blur_up","Bộ sưu tập đá quý")],td=0.7)
# rock / sports
R("rock_power","Rock mạnh","Đấm, rung dư chấn, chữ khối",["rock","mạnh"],"quick","shake_whip","war_desat","aftershock",MK3["punked"],[("extrude_grow","ROCK SOLID"),("glitch_slice","Bền như đá")],td=0.4,sfx=[[0.2,PUNCH]])
R("rock_road","Đường dài","Cẩu xuống, Kodak Vision, chữ mặt phẳng",["rock","kể chuyện"],"calm","dip_navy","kodak_vision","crane_down",MK3["long_road"],[("plane_rise","The long road"),("word_blur_up","Skin đi cùng bạn")],td=0.8)
R("rock_proud","Tự hào","Rò sáng ấm, đẩy + lia lên",["rock","truyền cảm hứng"],"steady","light_leak_red","summer_film","push_pan_up",MK3["proud"],[("shadow_lift","Proud of you"),("word_box_cascade","Tự tay dán skin")],td=0.8)
R("sports_highlight","Highlight thể thao","Lia chéo, rung giật đầu cảnh, chữ lướt",["thể thao","năng lượng"],"fast","whip_diag","punchy","jolt_start",MK3["sports_hl"],[("char_skate","HIGHLIGHT"),("word_stretch","Tốc độ – Bền bỉ")],td=0.35,sfxCuts=SWOOSH)
R("sports_ko","Knock out","Đấm, crash zoom 2 lần, chớp",["thể thao","mạnh"],"quick","flash_quick","bleach_bypass","double_crash",MK3["ko"],[("word_zoom_through","K.O.!"),("heartbeat_text","Trầy xước bị hạ gục")],td=0.3,sfx=[[2.1,PUNCH],[4.3,PUNCH]])
R("sports_carry_on","Bền bỉ","Ray dolly, thép, nhãn xanh",["thể thao","kể chuyện"],"steady","push_scale","thriller_steel","dolly_side",MK3["carry_on"],[("char_slide_left","Không bỏ cuộc"),("word_box_cascade","Chống trầy cả năm")])
R("sports_games","Thế vận","Breakbeat, 7 thanh quét lên, nhịp 90",["thể thao","beat"],"fast","bars_up_7","vibrant_pop","pulse_90bpm",MK3["games"],[("words_alternate","Sẵn sàng thi đấu")],td=0.5)
R("sports_rock_drive","Đua rock","Lia rung, rung xe, tông thép",["thể thao","rock"],"rapid","shake_whip","cold_steel","car_ride",MK3["sports_rock"],[("char_skate","FULL THROTTLE")],td=0.35)
R("sports_happy","Vui khoẻ","Trời xanh, rơi nảy, chữ nhiều màu",["thể thao","vui"],"quick","drop_bounce","sky_pop","reveal_drop",MK3["happy_times"],[("letter_colors","Khoẻ – Vui – Đẹp")],td=0.6)
R("sports_sounds_good","Nghe đã tai","Funk rock, gập lên, punch xoay",["thể thao","funk"],"quick","fold_up","warm_contrast","zoom_punch_rotate",MK3["sounds_good"],[("pop_stroke","Sounds good!"),("sticker_slap","Chốt đơn")],td=0.6)
# travel / summer / vlog
R("travel_walk","Đi bộ khám phá","Gimbal trôi, Kodak Gold, phụ đề",["du lịch","vlog"],"steady","slide_fade_right","kodak_gold","drift_wander",MK3["keep_walking"],[("caption_pop","Đi đâu cũng mang theo MacBook"),("caption_pop","Skin giữ máy như mới")])
R("travel_tears_joy","Hành trình","Rò sáng ấm, đẩy + lia, nhãn du lịch",["du lịch","kể chuyện"],"steady","light_leak","portra_800",["push_pan_right","push_pan_left"],MK3["tears_joy"],[("word_blur_up","Mỗi chuyến đi"),("char_slide_left","một kỷ niệm"),("pill_expand","Skin du lịch")],td=0.9)
R("travel_villa","Villa nghỉ dưỡng","Xanh ngọc, mở bầu dục, trôi",["du lịch","sang"],"calm","iris_oval_h","jade","drift_figure8",MK3["villa"],[("char_from_center","VILLA MODE")],td=0.8)
R("summer_ukulele","Ukulele","Bơ vàng, sóng chữ, lắc thuyền",["mùa hè","vui"],"steady","wave_wipe_down","butter","boat_rock",MK3["ukulele"],[("char_wave_in","Summer vibes"),("sticker_slap","Đi biển thôi")],td=0.7)
R("summer_fun","Mùa hè vui","Citrus, bật ra giữa, ký tự nhiều màu",["mùa hè","vui"],"quick","pop_in","citrus","reveal_scale_pop",MK3["summer_fun"],[("letter_colors","Hè rực rỡ"),("bounce_line","Skin màu tươi")],td=0.6)
R("summer_park","Dạo công viên","Fuji C200, trượt mờ, nhấp nhô",["mùa hè","vlog"],"steady","slide_fade_up","fuji_c200","drift_bob",MK3["park"],[("caption_pop","Cuối tuần ra công viên"),("caption_pop","Laptop xinh hơn hẳn")])
R("summer_playground","Sân chơi","Kẹo bông, trái tim, thạch rung",["mùa hè","dễ thương"],"quick","iris_heart","bubblegum","jelly",MK3["playground"],[("char_spring_pop","Dễ thương xỉu"),("pill_expand","Skin Kẹo bông")],td=0.7)
R("travel_forest","Rừng sâu","Sau mưa, gợn sóng, chữ khói",["du lịch","tự nhiên"],"calm","ripple","after_rain","dream_drift_blur",MK3["forest_walk"],[("smoke_in","Lạc vào rừng xanh")],td=0.9)
R("travel_dance","Nhảy cùng","Hoàng hôn hồng, lật dọc, nhịp",["du lịch","vui"],"quick","flip_x_short","dawn_pink","pulse_90bpm",MK["pop05"],[("words_alternate","Nhảy cùng skin mới")],td=0.5)
R("summer_oh_lord","Nắng gắt","Hạ, tia sáng quét, đẩy đều",["mùa hè","năng lượng"],"fast","scanline_wipe","summer_heat","push_in_linear_strong",MK3["oh_lord"],[("word_zoom_through","NÓNG!"),("char_scale_down","Skin chống nóng tay")],td=0.4)
# fashion
R("fashion_runway","Sàn diễn","Lùi phối cảnh, serif rộng, Bodoni",["thời trang","luxury"],"steady","dip_navy","chrome_cool","perspective_pull",MK3["i_do"],[("tracking_in","FALL / WINTER 26"),("split_halves","Runway Skin")],td=0.6)
R("fashion_karma","Karma","Lùi vào giữa, ruby, zoom 4 nấc",["thời trang","beat"],"fast","iris_inward","ruby","step_in_4",MK3["karma"],[("word_cycle","Đẹp – Chất – Riêng – Bạn")],td=0.5)
R("fashion_off_mind","Không quên được","Lilac, nét thở, ký tự lấy nét",["thời trang","aesthetic"],"steady","blur_heavy","lilac","blur_breathe",MK3["off_my_mind"],[("char_blur","Can't get you off my mind")],td=0.7)
R("fashion_island","Island","San hô, đẩy + lia, nhãn hồng",["thời trang","mùa hè"],"quick","tilt_slide","coral","push_pan_down",MK3["island_beat"],[("stretch_in","ISLAND SKIN"),("pill_expand","Mùa hè 2026")],td=0.5)
R("fashion_one_more","One more dance","Duotone hồng–xanh, chồng thẻ",["thời trang","pop"],"quick","rise_card","pink_blue_duo","pulse_120bpm",MK3["one_more_dance"],[("word_fall","One more dance")],td=0.6)
R("fashion_magazine","Bìa tạp chí","Rose gold, lật cửa, chữ lật",["thời trang","tạp chí"],"steady","swap_3d","rose_gold","keystone_left",MK3["heartbeat_pop"],[("word_flip_down","Số tháng 11"),("char_from_center","LUCAS")],td=0.7)
R("fashion_tech_house","Tech fashion","Graphite, sọc 6 dải, crash góc",["thời trang","tech"],"fast","tiles_horizontal_6","graphite","crash_zoom_tl",MK3["tech_house"],[("char_flip_x","GRAPHITE"),("box_outline_draw","Limited")],td=0.5)
R("fashion_editorial_bw","Editorial đen trắng","Acros, dải chéo, lùi chậm",["thời trang","bw"],"calm","band_diagonal","acros","pull_out_s_curve",MK3["thinking"],[("word_blur_up","Black & White Collection")],td=0.8)
# motivational / story
R("story_dreaming_big","Mơ lớn","Sáng dần, cẩu lên, chữ dựng",["truyền cảm hứng","kể chuyện"],"build","glow_dissolve","golden_hour","crane_up",MK3["dreaming_big"],[("plane_rise","Dream big"),("word_blur_up","Bắt đầu từ chiếc MacBook")],td=0.6)
R("story_raising","Vươn lên","Đẩy chữ S, nhãn kem, Portra 160",["truyền cảm hứng"],"steady","slide_fade_up","portra_160","push_in_s_curve",MK3["raising"],[("char_fade","Mỗi ngày một tốt hơn"),("pill_expand","Bắt đầu hôm nay")],td=0.7)
R("story_driving","Khát vọng","Đẩy tăng tốc, Kodak Vision, tiêu đề ghép",["truyền cảm hứng","cinematic"],"build","zoom_blur_swap","kodak_vision","push_in_ease_in",MK3["driving_amb"],[("split_halves","Ambition"),("shadow_lift","Lucas Skin")],td=0.5,layout=["bars"])
R("story_bw_to_color","Hồi sinh màu","Đen trắng → màu, lấy nét",["kể chuyện","reveal"],"duo","luma_dissolve","clean_feed","bw_to_color",MK3["special"],[("fade_up","Trước…"),("gradient_shine_chars","…và sau khi dán")],td=0.8)
R("story_memory","Ký ức","Màu → đen trắng, sepia, cuộn phim",["kể chuyện","retro"],"steady","film_roll","nostalgic_neg","color_to_bw",MK3["long_road"],[("word_blur_up","Ngày đầu mua máy"),("char_fade","vẫn như mới")],td=0.6,layout=["grain"])
R("story_happy_home","Về nhà","Ấm áp, mật ong, trôi nhẹ",["kể chuyện","ấm"],"calm","dissolve_long","honey","drift_sway",MK3["happy_home"],[("char_wave_in","Ở nhà vui nhất"),("word_blur_up","Góc làm việc xinh hơn")],td=0.9)
R("story_follow_home","Theo về","Đẩy cuối cảnh, Astia, nhãn chat",["kể chuyện","chat"],"steady","slide_fade_right","astia","push_in_late",MK3["follow_home"],[("typing_bubble","Shop ơi dán skin được không?"),("typing_bubble","Được luôn nha!")])
R("story_bopper","Bopper","Đồng thau, xoay từng nấc, bảng lật",["kể chuyện","retro"],"quick","vhs_roll","bronze","rotate_tick",MK3["bopper"],[("split_flap","MEMPHIS 1959"),("extrude_grow","RETRO")],td=0.5)
# ambient / aesthetic
R("ambient_opal","Opal","Ngọc trai, mở tròn mờ, trôi mơ",["ambient","aesthetic"],"calm","iris_soft","pearl","dream_drift_blur",MK3["opalescent"],[("char_fade","opalescent")],td=1.0)
R("ambient_spirit","Linh hồn rừng","Rêu rừng, chữ khói, mất nét",["ambient","tự nhiên"],"calm","ripple","forest_moss","blur_breathe",MK3["spirit_woods"],[("smoke_in","yên tĩnh")],td=1.0)
R("ambient_cyber_city","Thành phố cyber","Neon Hồng Kông, quét tia, LED",["ambient","tech","tối"],"steady","scanline_wipe","hk_neon","dolly_side",MK3["cyber_city"],[("neon_draw","CYBER CITY"),("char_flip_x","2077")],td=0.6)
R("ambient_meditation","Thiền","Oat be, hoà tan dài, thở",["ambient","nhẹ"],"calm","dissolve_long","oat","breathing",MK3["smooth_med"],[("char_fade","hít vào… thở ra")],td=1.0)
R("ambient_rest","Nghỉ ngơi","Sương mù, mất nét cuối, chậm",["ambient","nhẹ"],"duo","glow_dissolve","foggy","defocus_end",MK3["rest_now"],[("zoom_out_blur","Rest now")],td=1.0)
R("aesthetic_matcha","Matcha latte","Matcha, trượt mờ, chữ viết tay",["aesthetic","café"],"steady","slide_fade_down","matcha","drift_circle",MK3["thinking"],[("handwrite","matcha & macbook"),("char_fade","một buổi chiều")],td=0.8)
R("aesthetic_latte","Latte art","Latte, mở khung bo, Polaroid",["aesthetic","café"],"steady","iris_rounded","latte","push_in_early",MK3["you_got_jazz"],[("char_blur","Coffee & Code")],td=0.7)
R("aesthetic_lilac","Lilac dreams","Lilac, bokeh, trôi số 8",["aesthetic","dễ thương"],"calm","bokeh_flash","lilac","drift_figure8",MK3["beautiful_dream"],[("char_wave_in","lilac dreams 💜")],td=0.9)
# sales / product / tutorial
R("sale_coin_rain","Mưa xu","Tiếng xu, lấp lánh, giá đập nhịp",["bán hàng","sale"],"quick","sparkle_burst","vibrant_pop","reveal_scale_pop",MK3["happy_times"],[("heartbeat_text","CHỈ 390K"),("pill_expand","Mua ngay")],td=0.6,sfx=[[0.3,COIN],[4.6,COIN],[8.9,COIN]])
R("sale_strike_price","Gạch giá","Gạch giá cũ, nhúng đỏ, đẩy",["bán hàng","sale"],"steady","dip_red","punchy","push_in_fast",MK3["follow_home"],[("strike_reveal","490K"),("heartbeat_text","390K"),("pill_expand","Chỉ 3 ngày")])
R("sale_marquee","Băng rôn chạy","Chữ chạy, sọc dọc, phập",["bán hàng","sale"],"fast","tiles_vertical_6","citrus","pulse_120bpm",MK3["lets_move"],[("marquee","FLASH SALE · GIẢM 20% · FREESHIP")],td=0.5)
R("sale_countdown_red","Đếm ngược đỏ","Nhịp tim, rung tăng dần, đỏ",["bán hàng","kịch tính"],"build","dip_red","crimson","tremor_build",MK3["greed"],[("heartbeat_text","Còn 3 giờ"),("word_zoom_through","CHỐT ĐƠN")],td=0.4,sfx=[[0.2,"syn_heartbeat.mp3"]])
R("sale_unbox","Đập hộp","Lật vào dọc, sticker, chớp",["bán hàng","sản phẩm"],"steady","unfold","clean_feed","flip_reveal_x",MK3["happy_times"],[("sticker_slap","Unbox nè!"),("word_box_cascade","Skin · Dụng cụ · Hướng dẫn")],td=0.6)
R("sale_review_chat","Review qua chat","Bong bóng đang nhập, K-drama",["bán hàng","review"],"steady","slide_fade_up","k_drama_soft","drift_bob",MK3["special"],[("typing_bubble","Skin dán có bền không shop?"),("typing_bubble","1 năm vẫn đẹp nha!"),("sticker_slap","5 ★")])
R("sale_redacted","Giá bí mật","Gỡ vạch che, đen trắng → màu",["bán hàng","reveal"],"steady","band_diagonal","clean_feed","bw_to_color",MK3["complicated"],[("redact_reveal","Giá chỉ 390K"),("pill_expand","Inbox ngay")])
R("product_tabletop","Mặt bàn sản phẩm","Góc mặt bàn, phản chiếu, Space Gray",["sản phẩm","sang"],"steady","rise_card","space_gray",["tabletop","orbit_slow"],MK3["courage"],[("mirror_reflect","Space Gray"),("box_outline_draw","Vừa khít từng mm")])
R("product_starlight","Starlight","Starlight, lấp lánh, quay quanh",["sản phẩm","sang"],"calm","sparkle_burst","starlight","orbit_tilt",MK3["golden_storm"],[("char_blur","Starlight"),("gradient_shine_chars","Lấp lánh như mới")],td=0.8)
R("product_midnight","Midnight","Midnight, lia 3D, neon vẽ",["sản phẩm","tối"],"steady","dip_navy","midnight_blue",["pan_3d_left","pan_3d_right"],MK3["night_sky"],[("neon_draw","MIDNIGHT"),("word_blur_up","Skin cùng màu máy")],td=0.7)
R("product_xray","Soi cấu tạo","X-quang → màu, quét tia, mono",["sản phẩm","tech"],"steady","scanline_wipe","xray",["snap_in_hold_out","static"],MK3["cyber_city"],[("cursor_select","Lớp 1: vinyl 3M"),("cursor_select","Lớp 2: keo không vết")],sfxCuts=LASER)
R("product_thermal","Kiểm tra nhiệt","Ảnh nhiệt, chữ LED, chậm",["sản phẩm","tech"],"steady","glitch_blocks","thermal","static",MK3["min_techno"],[("split_flap","TEMP · 32°C"),("word_blur_up","Skin không làm nóng máy")],td=0.4)
R("tutorial_steps_bars","Hướng dẫn thanh quét","Thanh quét 4, nhãn xanh, đẩy",["hướng dẫn","bước"],"steady","bars_right_4","noon_bright","push_in_medium",MK3["raising"],[("char_slide_left","01 · Lau sạch"),("char_slide_left","02 · Canh mép"),("char_slide_left","03 · Miết đều"),("char_slide_left","04 · Hoàn tất")],sfxCuts=CLK)
R("tutorial_checklist","Checklist","Khung vẽ, tick, sáng",["hướng dẫn","danh sách"],"steady","wipe_soft_330","bright_airy","static",MK3["special"],[("box_outline_draw","✓ Không bọt khí"),("box_outline_draw","✓ Không lệch mép"),("box_outline_draw","✓ Không để keo")],sfx=[[0.3,"syn_tick.mp3"],[4.7,"syn_tick.mp3"],[9.1,"syn_tick.mp3"]])
R("tutorial_select_text","Ghi chú màn hình","Bôi đen chữ, mono, quét tia",["hướng dẫn","tech"],"steady","scanline_wipe","tech_clean","push_in_early",MK3["min_techno"],[("cursor_select","Mẹo: dùng thẻ gạt"),("cursor_select","Miết từ giữa ra")])
R("tutorial_speed_steps","Tua các bước","Tua 1.5x, 4 nấc zoom, bảng lật",["hướng dẫn","tua"],"fast","cut","contrast_pop","fast_15",MK3["games"],[("split_flap","STEP 1-2-3"),("word_cycle","Lau – Dán – Miết – Xong")])
R("brand_signature_v3","Signature v3","Nhãn lợi ích nhà Lucas bản 3: hộp từng từ, trượt mờ, Follow",["nhà Lucas","bán hàng"],"steady","slide_fade_right","clean_feed","push_in_s_curve",M["tech_calm"],[("two_tone","Skin cùng màu máy"),("word_box_cascade","Chống trầy mặt đáy"),("word_blur_up","Ôm khít từng mép"),("pill_expand","Follow Lucas ngay 🔔")])
R("brand_outro_heart","Outro trái tim","Mở trái tim, cảm ơn, Follow",["nhà Lucas","outro"],"duo","iris_heart","rose_gold","soft_glow_push",MK3["beautiful_dream"],[("char_wave_in","Cảm ơn bạn đã xem 💛"),("pill_expand","Follow Lucas")],td=0.8)
R("brand_intro_led","Intro LED","Bảng lật logo, flash, đẩy",["nhà Lucas","intro"],"hook","flash_quick","contrast_pop",["flash_push","push_in_slow"],MK3["higher"],[("split_flap","LUCAS SKIN"),("word_blur_up","Dán skin MacBook")],td=0.4)

dup = [k for k, n in __import__("collections").Counter((i["section"], i["id"]) for i in items).items() if n > 1]
assert not dup, f"duplicate ids: {dup}"
json.dump(items, open(OUT, "w"), ensure_ascii=False, indent=1)
from collections import Counter; print(Counter(i["section"] for i in items))
