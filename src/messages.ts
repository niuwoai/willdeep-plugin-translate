const zh = {
  searchModel:'搜索模型或路由组',noMatch:'找不到匹配的模型，请换个关键词。',group:'路由组',
  presetsOnly:'当前宿主只提供预设模型。请使用支持 Magpie 目录的 WillDeep 并授权快译。',
  catalogOffline:'未能读取 Magpie 目录。当前只显示预设模型，请检查网关后刷新。',
  title:'快译',source:'原文语言',target:'目标语言',auto:'自动检测',swap:'互换语言',input:'原文',placeholder:'输入或粘贴需要翻译的文字…',
  translate:'翻译',again:'重新翻译',pending:'正在翻译…',stop:'停止',stopped:'已停止等待',clear:'清空原文',undo:'撤销',
  model:'模型',provider:'AI 供应商',choose:'选择翻译模型',apply:'应用设置',loading:'正在加载模型…',local:'本地',refresh:'刷新模型列表',
  empty:'暂无可用模型，请在 Willdeep 配置供应商和模型后刷新。',lost:'原模型已不可用，请重新选择。',loadFailed:'无法加载模型，请检查插件的 AI 权限后重试。',
  style:'翻译风格',natural:'自然',formal:'正式',concise:'简明',result:'译文',waiting:'译文将在这里显示',copy:'复制译文',copied:'已复制',
  manual:'已选中译文，请手动复制。',history:'历史记录',temporary:'仅保留本页最近 20 条，离开页面后清空。',none:'暂无翻译记录',
  remove:'删除记录',close:'关闭',same:'请选择不同的原文语言和目标语言。',specify:'请先指定原文语言再互换。',stale:'设置已更改，当前显示的是上次译文。',
  different:'宿主返回的供应商或模型与选择不同，请核对译文来源。',retry:'重试',failed:'翻译失败，请检查所选模型的配置或稍后重试。',
  tooLong:'文本过长，请分段翻译。',blank:'模型没有返回译文，请重试或切换模型。',unavailable:'请在 Willdeep 中打开快译。',
  storage:'未能保存或读取偏好设置，请核对所选模型。',timeout:'等待超时，请稍后重试。',example:'换个示例',shortcutMac:'⌘ ↵',shortcutOther:'Ctrl ↵',
  fallback:'宿主未返回完整模型信息。',noModels:'请在 Willdeep 为此供应商配置模型，然后刷新列表。配置前无法翻译。',
  pendingModel:'待配置模型',gateway:'网关',defaultProvider:'默认',selectProvider:'请选择供应商',selectModel:'请选择模型',
  emptyLocal:'请先在本机安装模型，在 Willdeep 中选定该模型后刷新。'
}
export type Messages = typeof zh
const en:Messages = {
  searchModel:'Search models or groups',noMatch:'No matching models. Try another search.',group:'Group',
  presetsOnly:'Only presets are available. Use a WillDeep version with Magpie catalog support and authorize Quick Translate.',
  catalogOffline:'Magpie catalog unavailable. Showing presets only. Check the gateway and refresh.',
  title:'Quick Translate',source:'Source language',target:'Target language',auto:'Detect language',swap:'Swap languages',input:'Source text',placeholder:'Type or paste text to translate…',
  translate:'Translate',again:'Translate again',pending:'Translating…',stop:'Stop',stopped:'Stopped waiting',clear:'Clear input',undo:'Undo',
  model:'Model',provider:'AI provider',choose:'Choose translation model',apply:'Apply settings',loading:'Loading models…',local:'Local',refresh:'Refresh models',
  empty:'No available models. Configure a provider and model in Willdeep, then refresh.',lost:'Model unavailable. Please choose again.',loadFailed:'Cannot load models. Check plugin AI permissions and try again.',
  style:'Translation style',natural:'Natural',formal:'Formal',concise:'Concise',result:'Translation',waiting:'Your translation will appear here',copy:'Copy translation',copied:'Copied',
  manual:'Translation selected. Copy it manually.',history:'History',temporary:'Up to 20 translations, cleared when leaving this page.',none:'No translations yet',
  remove:'Delete entry',close:'Close',same:'Select a different target language.',specify:'Choose a source language before swapping.',stale:'Settings changed. Showing the previous translation.',
  different:'The host reported a different provider or model. Check the translation source.',retry:'Retry',failed:'Translation failed. Check your model settings or try again later.',
  tooLong:'Text too long. Translate it in smaller sections.',blank:'No translation returned. Try again or switch models.',unavailable:'Open Quick Translate in Willdeep.',
  storage:'Preferences unavailable. Check your selection.',timeout:'Timed out. Please try again.',example:'New example',shortcutMac:'⌘ ↵',shortcutOther:'Ctrl ↵',
  fallback:'The host did not return full model details.',noModels:'Configure a model for this provider in Willdeep, then refresh to translate.',
  pendingModel:'No model',gateway:'Gateway',defaultProvider:'Default',selectProvider:'Select a provider',selectModel:'Select a model',
  emptyLocal:'Install a local model, select it in Willdeep, then refresh.'
}
const ja:Messages = {
  searchModel:'モデルまたはグループを検索',noMatch:'該当するモデルがありません。検索語を変更してください。',group:'グループ',
  presetsOnly:'設定済みモデルのみです。Magpie 一覧に対応する WillDeep でプラグインを許可してください。',
  catalogOffline:'Magpie 一覧を取得できません。設定済みモデルのみ表示中です。接続を確認して更新してください。',
  title:'クイック翻訳',source:'原文の言語',target:'翻訳先の言語',auto:'自動検出',swap:'言語を入れ替える',input:'原文',placeholder:'翻訳するテキストを入力または貼り付け…',
  translate:'翻訳',again:'再翻訳',pending:'翻訳中…',stop:'停止',stopped:'待機を停止しました',clear:'原文を消去',undo:'元に戻す',
  model:'モデル',provider:'AI プロバイダー',choose:'翻訳モデルを選択',apply:'設定を適用',loading:'モデルを取得中…',local:'ローカル',refresh:'モデルを更新',
  empty:'Willdeep でプロバイダーとモデルを設定し、更新してください。',lost:'モデルが利用できません。選択し直してください。',loadFailed:'モデルを取得できません。AI 権限を確認してください。',
  style:'文体',natural:'自然',formal:'フォーマル',concise:'簡潔',result:'訳文',waiting:'ここに訳文が表示されます',copy:'訳文をコピー',copied:'コピーしました',
  manual:'訳文を選択しました。手動でコピーしてください。',history:'翻訳履歴',temporary:'このページを閉じるまで直近 20 件を保持します。',none:'履歴はありません',
  remove:'履歴を削除',close:'閉じる',same:'異なる言語を指定してください。',specify:'入れ替える前に原文の言語を選択してください。',stale:'設定が変更されました。前回の訳文を表示しています。',
  different:'プロバイダーまたはモデルが選択と異なります。訳文の出所を確認してください。',retry:'再試行',failed:'翻訳に失敗しました。モデルの設定を確認してください。',
  tooLong:'長すぎます。分割して翻訳してください。',blank:'訳文がありません。再試行するか、モデルを変更してください。',unavailable:'Willdeep 内で開いてください。',
  storage:'設定を保存または取得できません。モデルを確認してください。',timeout:'タイムアウトしました。再試行してください。',example:'例文を変更',shortcutMac:'⌘ ↵',shortcutOther:'Ctrl ↵',
  fallback:'モデル情報が不足しています。',noModels:'翻訳するには Willdeep でこのプロバイダーのモデルを設定し、一覧を更新してください。',
  pendingModel:'モデル未設定',gateway:'ゲートウェイ',defaultProvider:'既定',selectProvider:'プロバイダーを選択',selectModel:'モデルを選択',
  emptyLocal:'ローカルモデルをインストールし、Willdeep でモデルを設定してから更新してください。'
}
export const messages = {zh,en,ja}
export const localeOf = (tag:string):keyof typeof messages => tag.startsWith('en')?'en':tag.startsWith('ja')?'ja':'zh'
export const examples = ['Sometimes, what we leave out matters just as much as what we put in.',
  'Could you send me the revised proposal by Friday?', 'The last train leaves at midnight.']
