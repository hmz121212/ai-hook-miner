const PLATFORM_NAMES = {
  xiaohongshu: '小红书',
  douyin: '抖音',
  bilibili: 'B站',
  youtube: 'YouTube',
  x: 'X (Twitter)'
}

const CONTENT_TYPE_NAMES = {
  video: '视频',
  image_text: '图文',
  product_ad: '产品广告',
  tutorial: '教程',
  opinion: '观点帖'
}

const PLATFORM_CONTEXT = {
  xiaohongshu: '用户以年轻女性为主，喜欢真实分享、种草推荐、生活方式内容。标题讲究"利他性"和"情绪共鸣"。',
  douyin: '用户覆盖面广，算法推荐驱动。前3秒必须抓住注意力，节奏快、反转多、强情绪。',
  bilibili: '用户偏年轻、二次元、知识型。弹幕文化强，喜欢有梗、有深度、有创意的内容。',
  youtube: '全球用户，中长视频为主。标题和缩略图共同决定点击，常用"how to"、"why"结构。',
  x: '文字为主，限制280字。需要极度精炼、观点鲜明、自带传播性。'
}

const STYLE_DIMENSIONS = [
  { name: '悬念反转', desc: '制造强烈的信息差和好奇心缺口，让读者忍不住想点开看结局' },
  { name: '反常识', desc: '用一个违背直觉的事实或观点开场，颠覆读者已有认知' },
  { name: '痛点共鸣', desc: '精准描述读者正在经历的痛苦或困扰，让他觉得"说的就是我"' },
  { name: '身份标签', desc: '用"X型人""X类人"等身份标签让目标用户产生归属感和代入感' },
  { name: '数据冲击', desc: '用一个具体、夸张但真实的数据开场，制造冲击力' },
  { name: '故事开场', desc: '用一个微型故事或场景开头，用叙事张力吸引读者' },
  { name: '情绪对比', desc: '制造前后强烈对比，如"从月薪3000到月入3万"的逆袭感' },
  { name: '利益承诺', desc: '直接告诉读者看完能获得什么价值或解决什么问题' },
  { name: '互动提问', desc: '用一个引发思考或争论的问题开场，激发评论和互动欲望' },
  { name: '紧迫感', desc: '制造稀缺性和即时行动的压力，如"最后机会""限时""马上删"' }
]

export function buildPrompt(topic, platform, contentType) {
  const platformName = PLATFORM_NAMES[platform] || platform
  const contentTypeName = CONTENT_TYPE_NAMES[contentType] || contentType
  const platformContext = PLATFORM_CONTEXT[platform] || ''

  const styleDescriptions = STYLE_DIMENSIONS
    .map((s, i) => `${i + 1}. ${s.name}：${s.desc}`)
    .join('\n')

  return `你是一位顶级社交媒体爆款文案专家。

用户要在【${platformName}】平台发布一条【${contentTypeName}】，主题是【${topic}】。

${platformContext}

请针对这个主题生成10个不同风格的爆款开头Hook。每个Hook必须对应严格对应下面一种风格，10个Hook覆盖全部10种风格，不能重复：

${styleDescriptions}

**要求：**
- 每个Hook控制在15-60字，适合中文表达
- 贴合${platformName}的平台调性和用户喜好
- 点击欲评分(clickScore)要客观，有明显优劣区分，高分理由充分
- 推荐理由(reason)要具体，说出这个Hook为什么能吸引点击

**返回格式：严格JSON数组，不要markdown代码块包裹：**
[{"text":"hook文案","style":"风格名称","clickScore":8.5,"reason":"推荐理由"}]
`
}

export { PLATFORM_NAMES, CONTENT_TYPE_NAMES, STYLE_DIMENSIONS }
