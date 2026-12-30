import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'プライバシーポリシー | 九星気学・方位学鑑定',
};

export default function PrivacyPage() {
  return (
    <div className="px-4 py-8 sm:py-12">
      <article className="max-w-3xl mx-auto bg-white px-5 py-8 sm:px-10 sm:py-12 text-base leading-[1.8] text-gray-800">
        <h1 className="text-2xl sm:text-3xl font-bold font-serif mb-6">プライバシーポリシー</h1>
        <p>「九星気学・方位学鑑定」（以下、当サイト）が、入力された情報をどう扱うかを書いたページです。</p>

        <h2 className="text-lg font-bold mt-8 mb-2">1. お使いのブラウザの中に保存するもの</h2>
        <ul>
          <li>・生年月日</li>
          <li>・性別</li>
          <li>・方位盤の表示の設定、地図の画面の幅の設定</li>
        </ul>
        <p>これらは、次に開いたときに入力し直さなくてよいように、お使いのブラウザの中だけに保存します。鑑定の計算も、お使いのブラウザの中で行います。暦の計算を試すページ（/test/calculation）で選んだ日付だけは、計算のために当サイトのサーバーへ送り、そこから外の計算サイト（keisan.site）へ送ります。消したいときは、ブラウザの「サイトのデータを削除」で消せます。</p>

        <h2 className="text-lg font-bold mt-8 mb-2">2. チャットに書いた内容</h2>
        <p>トップページのチャットに書いた文と、それまでのやり取り、本命星は、回答を作るために当サイトのサーバーへ送ります。AI が回答を作るときは、Google の AI（Gemini）にも送ります。当サイトは、チャットの内容を保存しません。名前や住所など、人に知られたくないことは書かないでください。</p>

        <h2 className="text-lg font-bold mt-8 mb-2">3. 地図と場所の検索</h2>
        <ul>
          <li>・地図の画像は OpenStreetMap から読み込みます。このとき、見ている地図の場所と、お使いの端末の IP アドレスが OpenStreetMap に伝わります。</li>
          <li>・場所の検索に入れた文字は、OpenStreetMap の検索（Nominatim）へ送ります。</li>
          <li>・「現在地」のボタンを押し、ブラウザで許可したときだけ、位置の情報を使います。位置の情報は、地図の中心を動かすために使い、当サイトのサーバーへは送りません。</li>
        </ul>

        <h2 className="text-lg font-bold mt-8 mb-2">4. 画面を出すために読み込むもの</h2>
        <p>地図の部品や背景の画像を、外のサービス（unpkg、cdnjs、Transparent Textures）から読み込みます。このとき、お使いの端末の IP アドレスなどが、それぞれのサービスに伝わります。</p>

        <h2 className="text-lg font-bold mt-8 mb-2">5. サイトを動かしているサービス</h2>
        <p>当サイトは Vercel のサーバーで動いています。ページを開くと、IP アドレスやブラウザの種類など、通信に要る情報が Vercel に伝わります。</p>

        <h2 className="text-lg font-bold mt-8 mb-2">6. 使っていないもの</h2>
        <p>当サイトは、アクセス解析や広告の道具を入れていません。</p>

        <h2 className="text-lg font-bold mt-8 mb-2">7. このページの変更</h2>
        <p>内容を変えたときは、このページに載せます。</p>

        <p className="mt-8">最終更新日：2026年12月30日</p>
      </article>
    </div>
  );
}
