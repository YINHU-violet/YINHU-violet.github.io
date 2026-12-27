/* The catalogue is independent of the layout. Images use their stable keys in art.js.
   For covers, a key starting in @ refers to a still from the corresponding cut. */
(() => {
  const categories = [
    ['concept','场景设计','Scene Design'], ['cg','CG 短片','CG Films'], ['space','空间','Spatial Design'],
    ['graphic','平面设计','Graphic Design'], ['painting','绘画','Painting'], ['agent','Agent 工作流','Agent Workflows']
  ];
  Object.assign(ART.sizes,{"ride":[1922,808],"type":[2840,992],"density":[1280,538],"signal":[1404,982],"scene-21":[3000,1266],"scene-16":[3000,1534],"scene-4":[3000,1266],"scene-28":[4200,2233],"scene-6":[3000,1266],"scene-5":[3000,1266],"scene-8":[3000,1266],"scene-9":[3000,1266],"scene-7":[3000,1266],"scene-22":[3000,1557],"scene-23":[3000,1266],"scene-17":[3000,1266],"scene-20":[3000,1266],"scene-24":[3000,1266],"scene-25":[3000,1266],"scene-26":[3000,1266],"painting-0":[2766,1712],"painting-1":[2370,1481],"painting-2":[2312,3072],"painting-3":[2810,3072],"viking-1":[3840,1624],"viking-2":[3840,1624],"viking-3":[3840,1624],"viking-4":[3840,1624],"viking-5":[3840,1624],"viking-6":[3603,1832],"mono-1":[5368,2266],"mono-2":[5365,2257],"mono-3":[2560,1080],"mono-4":[2560,1080],"mono-5":[2560,1080]});
  const album = (label, ids) => ({kind:'album', label, ids:ids.map(String)});
  const book = (label, key) => ({kind:'book', label, ids:ART.docs[key]});
  const projects = [
    {
      id:'mist', cat:'cg', en:'White Mist District', zh:'白霭区', type:'VR 影像 · 世界观设计', cover:44, cut:2,
      color:'#91cdd1', lab:'从建筑到海报',
      text:'穿过雪原上的警戒线，进入红星照亮的大厅。高墙、瞭望塔与研究中心勾勒出白霭区的边界，人物设定和城里的宣传画则讲述了生活在这里的人。',
      groups:[
        album('概念图与角色',[44,33,40,41,35,34,36,37,39,38,43,45,46,29,31,28,30,32,42]),
        album('世界观内宣传物料',[20,19,26,22,25,21,24,23,27])
      ]
    },{
      id:'warning',cat:'cg',en:'Warning Ahead',zh:'前方预警',type:'CG 短片 · 动作设计',cover:'@2',cut:1,
      color:'#ffad7e',
      text:'前方的障碍突然落下，骑手必须在五秒内完成甩尾、压弯和脱险。参照赛车手过弯前的重心变化，把车把、前轮和身体的动作拆开调整，再以箱子坠落和警示符号提示危险。',
      notes:[['团队分工','摩托车骨骼绑定与动画制作'],['制作工具','Maya、Substance 3D Painter、Blender']],
      groups:[album('创作展板',['warning-1'])]
    },{
      id:'space',cat:'space',en:'For All Mankind',zh:'为全人类',type:'沉浸式投影 · 空间影像',cover:'@1',cut:0,
      color:'#aac4ff', lab:'展开环幕',
      text:'四面银幕围出一段冷战时期的太空竞赛史。观众需要转身、靠近，才能在核武研发、火箭试射和载人登月之间建立联系。现场录像也留下了人走进投影时投在墙上的影子。',
      notes:[['展陈形式','四面环幕投影'],['创作年份','2025']],
      groups:[album('空间设计展板',[17])]
    },{
      id:'speech',cat:'graphic',en:'The Movement of Discourse',zh:'话语运动',type:'动态字体 · 信息设计',cover:'@2',cut:1,
      color:'#ded5ff',lab:'文字轨道',
      text:'一条消息离开手机，变成直线、圆环和密集的字群。七张版面把传播的过程逐帧摊开，讨论在不断转述中，原本的话是如何改变意思的。',
      notes:[['作品形式','动态影像、七张 A1 版面']],
      groups:[book('话语运动 · 版面研究','speech')]
    },{
      id:'sun',cat:'cg',en:'Eastern Dawn',zh:'东曦既驾',type:'CG 短片 · 幕后制作',cover:'@2',cut:2,pos:'69% 50%',
      color:'#e7cb7f',
      text:'片名取自《桂苑丛谈》里的“东曦既驾”，意指朝阳升起。幕后影像把分镜、角色白模、灯光测试与合成后的镜头并置，展示荒原上的一场交锋如何从草图走到成片。',
      notes:[['制作流程','角色建模、动作设计、场景渲染与合成']],
      groups:[album('创作与制作流程',[5])]
    },{
      id:'cup',cat:'graphic',en:"HongLi’s Cup",zh:'图案',type:'图案设计 · 器物',cover:12,
      color:'#90b1f3', text:'把平面上的几何图案绕到杯壁上。蓝黄、红白与绿色的三组画面，分别从不同角度记录图案随杯身转动的样子。',
      groups:[album('图案应用',[12,13,11])]
    },{
      id:'fem',cat:'cg',en:'Femtometer',zh:'斐米特弥忒',type:'科幻影像 · 分镜设计',cover:'@4',cut:3,
      color:'#b5c5f5',text:'封闭世界的外面，真有一片密度为零的无限空间吗？为了追寻哥白尼的下落，布鲁诺带着密度仪走入禁区。项目手册交代故事的起点，三十页分镜记录了这场追寻。',
      groups:[album('项目手册',[1,2,3,0,4]),book('分镜脚本','fem')]
    },{
      id:'exhibit',cat:'space',en:'As Above, So Below',zh:'策展',subtitle:'如在其上，如在其下',type:'展览策划 · 空间设计',cover:'exhibit-14',
      color:'#e6c897',text:'以良渚校区图书馆为场地，方案将八位艺术家的摄影、影像与装置编排成四个章节。观众沿上下贯通的动线行走，从身体的微小感受出发，逐渐把视线投向宇宙。',
      notes:[['团队分工','展览空间与展具设计'],['展览提案','中国美术学院良渚校区图书馆']],
      groups:[book('策展方案','exhibit')]
    },{
      id:'zi',cat:'graphic',en:'Feng Zikai',zh:'丰子恺',type:'图文编排 · 书籍设计',cover:10,
      color:'#ddc8a8',text:'把丰子恺的漫画与文字编进一张长卷。几笔人物、竖排小字和纸面的空白，串起一个个日常片刻。',
      groups:[album('封面与展开页',[9,10])]
    },{
      id:'vr',cat:'cg',en:'VR & AR',zh:'星舵与 Coriolis',subtitle:'AR 与 VR 交互体验',type:'具身交互 · 手势设计',cover:'ppt-1',
      color:'#88e6d8',text:'两种用身体操控空间的方式。《Coriolis》把气压梯度力和科里奥利力转化为绳索的拉力与风感。《星舵》则借助 Rokid AR 眼镜，让玩家用手势操控星船，穿过三颗不同的星球。',
      notes:[['Coriolis','VR 科普体验设计'],['星舵分工','建模、特效制作，参与 UI 设计与实现']],
      groups:[book('Coriolis · VR 体验与故事板','vr'),book('星舵 · Star Helm · AR 交互','ppt')]
    },{
      id:'wax',cat:'graphic',en:'Wax & Color',zh:'染蜡',type:'材料实验 · 立体构成',cover:14,
      color:'#f58d9f',text:'流下的蜡凝固后像树皮，蜡纸弯折后的裂纹又像干涸的土地。这组实验从蜡的选材、染色和成型开始，尝试用材料本身的变化表现森林消退与干旱。',
      groups:[album('成品',[14]),book('构成小结','wax')]
    },{
      id:'rhapsody',cat:'cg',en:'Phantom Music Rhapsody',zh:'幻乐狂想曲',type:'舞台影像 · 视觉设计',cover:6,pos:'50% 8%',
      color:'#ab9af9',text:'故事发生在当代上海，舞台把现实和幻觉叠到了一起。镜头沿着 360° 环幕移动，灯光和角色从观众身边绕过。三张展板记录了分镜、模型关键帧和分层渲染。',
      notes:[['呈现形式','约三分钟的全景环幕影像'],['创作年份','2026']],
      groups:[album('演出与视觉设计',[6,'rhapsody1-1','rhapsody2-1'])]
    },{
      id:'architecture',cat:'space',en:'Fusion Flow Space',zh:'建筑改造',subtitle:'融动空间',type:'宿舍楼 · 空间改造',cover:'su-6',
      color:'#bace9d',text:'如何让宿舍楼的长走廊也成为可以停留的地方？中央书架把走廊分成两侧，旋转楼梯把相邻楼层连起来。休息和健身区沿动线展开，给原本单一的通道增加了新的用途。',
      groups:[album('宿舍楼改造',[18]),book('模型与空间视图','su')]
    },{
      id:'body',cat:'graphic',en:'Body',zh:'身体',type:'海报设计 · 黑白构成',cover:16,pos:'50% 39%',
      color:'#ccc7de',text:'吹奏与抓握，两组身体动作被拆成局部。照片、网格和不同尺度的文字，在纸面上标出动作的方向。',
      groups:[album('Flute / Grasp',[15,16])]
    },{
      id:'week1',cat:'cg',en:'Week 01',zh:'Week 01',type:'影像练习 · 废墟',cover:'@3',cut:2,
      color:'#c9d0dd',text:'灰色废墟里，一道披着兜帽的身影慢慢靠近。羽翼展开时，远景中的空城变成了人物的近景。',groups:[]
    },{
      id:'week2',cat:'cg',en:'Week 02',zh:'Week 02',type:'影像练习 · 面具',cover:'@2',cut:1,
      color:'#e77e86',text:'幽暗的长廊、金属面具与一道红光。切近眼睛之后，镜头又回到长廊尽头。',groups:[]
    },{
      id:'watch',cat:'graphic',en:'Watch',zh:'Watch',type:'符号设计 · 结构拆解',cover:7,pos:'50% 18%',
      color:'#c4bbdb',text:'先把日常器物简化成一组符号，再反过来，把一只表拆成层层叠放的零件。两张图从轮廓走到内部结构。',
      groups:[album('图形与爆炸图',[7,8])]
    }
  ];

  const scenes = [
    {
      id:'garage', cat:'concept', en:'After Hours', zh:'车库一隅', type:'场景灯光 · 载具建模', cover:'scene-16', color:'#b8cab0',
      intro:'同一辆酒红色摩托车，在棚拍光下展示轮廓，放进车库后，车漆只在窗光照到的地方亮起来。',
      text:'先看车，再看车停在哪里。单体展示里，金属边缘和车座的反光勾出低矮的车身。到了室内，楼梯、工具架与窗户把画面分成几层，摩托车藏在最暗的一层里。',
      groups:[album('车库与载具',['scene-16','scene-6'])]
    },{
      id:'sculpt',cat:'concept',en:'Faces in Stone',zh:'神像与面具',type:'角色雕刻 · 造型研究',cover:'scene-4',color:'#d3bdad',
      intro:'把正面的脸当作一根中轴，沿眉骨、颧骨和下颌向外生长出角、冠饰与铠甲。',
      text:'女神的头冠向上展开，肩甲向两侧垂落。另一组造型把重心移到眉眼，角尖向外挑起。去掉颜色后，凹槽的深浅和表面的转折决定了表情。',
      groups:[album('雕刻与细节',['scene-4','scene-5'])]
    },{
      id:'chapel',cat:'concept',en:'Medieval Chapel',zh:'中世纪教堂',type:'建筑原画 · 三视图',cover:'scene-28',color:'#d6c9b2',
      intro:'从几张教堂和木构民居的照片出发，设计一座由钟楼、陡屋顶和侧厅拼合而成的小教堂。',
      text:'先用正视、侧视和俯视图确定体块之间的位置，再把它们放回透视图里。沿外墙走一圈，石墙的分缝、木梁的方向、门廊的进深，都能在同一张图里找到依据。',
      groups:[album('透视、三视图与参考',['scene-28'])]
    },{
      id:'props',cat:'concept',en:'Objects & Spaces',zh:'道具与建筑模型',type:'三维建模 · 材质研究',cover:'scene-8',color:'#e4ba86',
      intro:'从船篷下的绳结和木桶，到拱门和穹顶，这组模型把尺度从手边的道具拉到整座建筑。',
      text:'帆船用条纹布、木板和成堆的货物交代使用痕迹。器械模型把焦点放在零件的连接处。建筑则保留了灰模和上色的对照，便于观察墙体比例和材质各自带来的变化。',
      groups:[album('帆船、建筑与器械',['scene-8','scene-9','scene-7'])]
    },{
      id:'paint',cat:'painting',en:'Studies in Light',zh:'人物与光',type:'数字绘画 · 色彩练习',cover:'painting-0',color:'#a7bdec',
      intro:'四张人物绘画，从持矛者身后的冷色风暴，画到红蓝交界处的一张侧脸。',
      text:'第一张把人物放在画面左侧，长矛的斜线牵着视线进入云层。黑白稿只留下轮廓和明暗，后两张肖像再分别用冷暖对照和金色逆光塑造面部的转折。',
      groups:[album('人物绘画',['painting-0','painting-1','painting-2','painting-3'])]
    }
  ];
  const introductions={
    mist:'漫过雪地的白雾遮住了城市边界。一段第一人称的潜入旅程，从森林里的路障一直通往地下大厅。',
    warning:'五秒钟，一次压弯。骑手冲出窄巷，贴着地面钻过突然落下的障碍物，在黄昏的街口重新扶正车身。',
    space:'把太空竞赛搬进一间四面都在放映的房间。火箭升空时，观众自己的影子也成了画面的一部分。',
    speech:'同一句话经过多少次转发，才会变成另一句话？这组动态排版把消息传播的路径画了出来。',
    sun:'荒原上，一只异兽迎面冲来。短片的幕后记录从角色建模开始，跟着一个动作走到最终的交锋镜头。',
    cup:'平铺时完整的一行字，绕上杯壁就会消失一半。三组图案试着让人转动杯子，才能读完画面。',
    fem:'哥白尼失踪后，布鲁诺带着密度仪进入禁区。他在寻找一个读数，也在寻找封闭世界的出口。',
    exhibit:'从身体的一次感知走到宇宙的尺度。展览借图书馆上下楼层的关系，串联八位艺术家的作品。',
    zi:'把丰子恺笔下的日常片刻编成一卷。读者顺着竖排文字展开长页，停在一幅幅小漫画前。',
    vr:'在 VR 里用身体感受风的偏转，在 AR 里用手掌托起星船。两套交互方案从不同的身体动作出发。',
    wax:'让蜡流淌、冷却，再把染过色的蜡纸折出裂缝。森林与干旱的形象，就从这些材料变化里长出来。',
    rhapsody:'当代上海的一场幻觉被搬上环形舞台。三分钟里，观众跟着光线转身，看人物在现实与幻景之间进出。',
    architecture:'一条只能经过的宿舍走廊，能不能让人愿意停一下？改造从一座书架和一段旋转楼梯开始。',
    body:'吹笛时的嘴唇和手指，抓握时的手掌和关节。两张黑白海报把一次动作拆成若干可读的细节。',
    week1:'一名戴兜帽的来客出现在废墟中。镜头由远及近，直到背后的黑色羽翼占满天空。',
    week2:'一束红光穿过长廊。镜头挪到面具前，停在几乎看不见眼神的眼眶上。',
    watch:'一只表可以简化到只剩几根线，也可以拆成几十个部件。两张图沿着相反的方向观察同一件器物。'
  };
  const patch={
    mist:{cover:43,cut:3,opening:3,focus:'46%',notes:[['呈现方式','第一人称 VR 影像'],['视觉设定','城市地形、核心建筑、角色与宣传画']]},
    warning:{cover:'ride',focus:'30%',opening:0,
      text:'压弯之前，骑手要先把重心送到弯内。我参考赛车手过弯的录像，分别调整前轮、车把和躯干，再让箱子在头顶落下。巷子里的暖光被短暂遮住，贴地摩擦的火花接过照明，直到车冲回亮处。'},
    sun:{opening:1,related:['monochrome','查看黑白概念原画'],notes:[['角色制作','Tripo 建模、拓扑整理、Mixamo 动作'],['场景与合成','Cinema 4D、Datasmith、Unreal Engine']],
      text:'片名取自《桂苑丛谈》里的“东曦既驾”，意指朝阳升起。黑白构图先确定视线落点，角色模型整理拓扑、匹配动作后，再把场景导入引擎。展板将白模、灯光与合成结果放在相邻的位置，方便逐镜比较。'},
    fem:{cover:'density',opening:0,notes:[['故事线索','禁区、密度仪与失踪的科学家'],['前期设计','故事梗概、场景设定与三十页分镜']]},
    speech:{cover:'type',opening:1,text:'先从手机对话框中抽出单个字符，再把转发关系画成线。消息向外扩散时，字号、排列方向和字距跟着改变。七张 A1 版面把动画暂停，留下传播过程里不同的截面。'},
    space:{cover:'signal',opening:2,cut:2,focus:'45%'},
    week1:{cover:'scene-21',opening:2,focus:'42%',text:'从断墙之间露出的圆塔开始，镜头先给出人物将要穿过的空间。兜帽压着面部，背光把一根根羽毛从灰白色的天空里分离出来，近景才看清来客的轮廓。'},
    week2:{opening:1,text:'长廊尽头的红点先定下视线的方向。画面切到冷灰色的金属面具，再推近到眼睛，最后回到被红色浸透的空间。细微的高光变化让静止的脸有了表情。'},
    vr:{text:'《Coriolis》把气压梯度力和科里奥利力转成绳索的拉力和不同方向的风，让学生从身体的偏转理解大气运动。《星舵》为 Rokid AR 眼镜设计了托举、牵引等手势，玩家用它们引导飞船穿过糖果、沙漠和海洋三颗星球。'},
    exhibit:{text:'方案把摄影、影像和装置编排成四个章节。空间与展具的设计要同时照顾两种距离，一种是走近作品时的观看距离，另一种是隔着楼层向上或向下望时，作品之间的距离。'},
    architecture:{text:'中央书架让原本只有一条直线的走廊分出两条路径。旋转楼梯把相邻楼层连起来，阅读、休息和健身的位置分布在沿途。改造总图标注这些功能，模型视图则把视线降到人的高度。'}
  };
  function addGroup(id,name,ids){projects.find(p=>p.id===id).groups.push(album(name,ids))}
  addGroup('warning','动作定格',['ride','scene-17']);
  addGroup('sun','成片与渲染',['scene-20','scene-24','scene-25']);
  addGroup('fem','场景设计',['scene-26']);
  addGroup('week1','废墟与角色',['scene-22','scene-21']);
  addGroup('week2','长廊与面具',['scene-23','shot:week2-2','shot:week2-3','shot:week2-4']);
  for(const p of projects)Object.assign(p,{intro:introductions[p.id]},patch[p.id]||{});
  // Keep each piece in one place even where the reel and design folio overlap.
  projects.unshift(...scenes.slice(0,4));
  projects.push(scenes[4]);
  projects.unshift({
    id:'viking',cat:'concept',en:'Viking Port',zh:'维京港',type:'场景设计 · 建筑与聚落',cover:'viking-6',pos:'50% 25%',color:'#bfdbed',
    intro:'雪山围住峡湾，长船沿着木栈桥靠岸。北行的船队在这里补给，货仓、集市和民居也沿着码头逐层展开。',
    text:'这座中世纪早期的北欧小港从一幢主屋开始。陡峭的三角屋架下，木板、石基和补过的屋顶留下了风雪的痕迹。最初的俯视构图把建筑挤在了一起，于是我把视线降到水面附近，让船帆、栈桥、主屋和雪山在画面里一层层拉开。',
    notes:[['场景设定','斯堪的纳维亚半岛北端 · 峡湾港口'],['设计过程','视觉参考、单体迭代、聚落布局与灯光构图']],
    groups:[album('维京港 · 从设定到成图',['viking-1','viking-2','viking-3','viking-4','viking-5','viking-6'])]
  });
  projects.unshift({
    id:'monochrome',cat:'concept',en:'Monochrome',zh:'黑白概念原画',type:'场景设计 · 光影与构图',cover:'mono-1',pos:'43% 50%',color:'#d8d4e3',
    intro:'战旗压在云下，光从石柱间落进空旷的大厅。五张黑白原画里，人物有时只占画面的一小点，却能让人读出空间的尺度。',
    text:'在战场上，逆光把成排的士兵和旗帜连成一道黑色的轮廓。走进殿堂，光束穿过高窗，落在石阶尽头。换到俯视角度，人物的长影又把视线带向画面中央。最后两张把同样的明暗关系放进舱室和悬浮的废墟里。',
    related:['sun','查看《东曦既驾》短片'],
    notes:[['系列','东曦既驾'],['画幅','宽银幕 · 5 幅']],
    groups:[{...album('场景原画',['mono-1','mono-3','mono-2','mono-4','mono-5']),featureFirst:true,
      captions:['战旗与人群','光落殿堂','长阶俯瞰','舱室逆光','浮空废墟'],
      descriptions:['战旗和士兵的剪影横亘在明亮的云隙下','高窗投下光束，照亮石柱之间的台阶与圆台','俯瞰斜穿画面的石阶，中央的人影投下长长的影子','三个人的身影出现在舱室尽头的亮光前','两个人面向远处的高塔，碎石悬在空中']}]
  });
  const order=['viking','warning','monochrome','garage','mist','sculpt','sun','paint','week1','props','week2','chapel','fem','space','rhapsody','speech','vr','exhibit','architecture','cup','wax','zi','body','watch'];
  projects.sort((a,b)=>order.indexOf(a.id)-order.indexOf(b.id));
  projects.forEach((p,i)=>{
    p.num=String(i+1).padStart(2,'0');
    p.category=categories.find(c=>c[0]===p.cat)[1];
    p.video=FILMS[p.id]||null;
    p.pictures=p.groups.flatMap(g=>g.ids);
  });
  const featured=['fem','mist','warning','space','sun'];
  const focus={fem:'32%',mist:'50%',warning:'44%',space:'46%',sun:'55%'};
  featured.forEach(id=>Object.assign(projects.find(p=>p.id===id),{feature:'media/reels/'+id+'.mp4',keyArt:id==='mist'?'media/art/43':'media/reels/'+id,focus:focus[id]}));
  const pair=projects.find(p=>p.id==='vr');
  const vrVariants={
    helm:{...pair,id:'helm',parent:'vr',zh:'星舵',en:'Star Helm',subtitle:'星舵 · AR 手势交互',type:'AR 游戏 · 手势交互',cover:'@2',opening:1,cut:1,color:'#87e5d8',
      intro:'戴上 AR 眼镜，星球就悬浮在房间里。摊开手掌，牵引星船，穿过糖果、沙漠和海洋三个世界。',
      text:'《星舵》为 Rokid AR 眼镜设计。玩家借助手势改变星船的航向，伸手就能碰到漂浮在身边的星球。影片在玩家的视野与旁观者的视角之间切换，把每个手势和它在游戏里产生的变化放在一起。',
      notes:[['我的工作','建模、特效制作，参与 UI 设计与实现'],['项目荣誉','Rokid 全球 AR & AI 开发大赛 · 校园优秀奖']],
      groups:[book('星舵 · 玩法与视觉设计','ppt')]},
    coriolis:{...pair,id:'coriolis',parent:'vr',zh:'科里奥利力',en:'Coriolis',subtitle:'科里奥利力 · VR 气象科普',type:'VR 体验 · 交互装置',cover:'@2',opening:1,cut:1,color:'#fe747b',
      intro:'一端是手里的控制器，另一端是绷紧的绳索。体验者顺着风向移动，感受气流如何偏离原来的方向。',
      text:'《Coriolis》把大气运动中的气压梯度力和科里奥利力转成手能感受到的拉力。在虚拟地图上选定位置，沿着气流前进，身体跟随绳索改变朝向，再对照经纬线观察运动轨迹的偏转。',
      notes:[['体验形式','VR 头显、双手控制器与绳索反馈'],['设计内容','体验流程、关卡、交互装置与故事板']],
      groups:[book('Coriolis · VR 体验与故事板','vr')]}
  };
  for(const p of Object.values(vrVariants)){
    p.video=FILMS[p.id];p.pictures=p.groups.flatMap(g=>g.ids);
  }
  window.WORK={categories,projects,featured,vrVariants};
})();
