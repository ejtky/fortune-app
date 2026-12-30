import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '利用規約 | 九星気学・方位学鑑定',
};

export default function TermsPage() {
  return (
    <div className="px-4 py-8 sm:py-12">
      <article className="max-w-3xl mx-auto bg-white px-5 py-8 sm:px-10 sm:py-12 text-base leading-[1.8] text-gray-800">
        <h1 className="text-2xl sm:text-3xl font-bold font-serif mb-6">利用規約</h1>
        <p>この規約は、「九星気学・方位学鑑定」（以下、当サイト）を使うときの決まりです。当サイトを使うときは、この規約に同意したものとします。</p>

        <h2 className="text-lg font-bold mt-8 mb-2">1. 当サイトでできること</h2>
        <p>当サイトは、九星気学にもとづく方位盤・吉方位・運勢の情報を、無料で見られるサイトです。</p>

        <h2 className="text-lg font-bold mt-8 mb-2">2. 鑑定の結果について</h2>
        <p>方位の吉凶や運勢は、九星気学という伝統的な占いの考え方で計算したものです。結果のとおりになることを約束するものではありません。</p>
        <p>流派や計算のしかたの違いで、ほかのサイトや本と結果が違うことがあります。</p>
        <p>チャットの回答は、AI が作ることがあります。まちがいを含むことがあります。</p>
        <p>健康・法律・お金など大事なことは、医師や弁護士などの専門家に相談し、ご自身で決めてください。</p>

        <h2 className="text-lg font-bold mt-8 mb-2">3. 地図について</h2>
        <p>地図に出る方位の線や範囲は、おおよその目安です。測量や登記など、正確さが要ることには使えません。</p>
        <p>
          地図のデータ：© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer" className="underline text-purple-700 hover:text-purple-900">OpenStreetMap contributors</a>
        </p>

        <h2 className="text-lg font-bold mt-8 mb-2">4. しないでほしいこと</h2>
        <ul>
          <li>・当サイトの動きをじゃますること、機械で大量にアクセスすること</li>
          <li>・許されていない方法で、当サイトの仕組みの中に入ろうとすること</li>
          <li>・法律に反すること、ほかの人の権利を侵すこと</li>
        </ul>

        <h2 className="text-lg font-bold mt-8 mb-2">5. 内容の変更と停止</h2>
        <p>当サイトは、予告なく内容を変えたり、公開を止めたりすることがあります。</p>

        <h2 className="text-lg font-bold mt-8 mb-2">6. 責任について</h2>
        <p>当サイトの情報を使ったことで損害が出ても、運営者は責任を負いません。ただし、運営者にわざと、または重い過失があったときなど、法律で責任を免れないときは、この限りではありません。</p>

        <h2 className="text-lg font-bold mt-8 mb-2">7. この規約の変更</h2>
        <p>この規約は、変えることがあります。変えたときは、このページに載せます。</p>

        <p className="mt-8">最終更新日：2026年12月30日</p>
      </article>
    </div>
  );
}
