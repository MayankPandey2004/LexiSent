interface TokenEffect {
  token: string;
  effect: number;
}

interface Props {
  tokens: TokenEffect[];
  finalScore: number;
}

export default function TokenEffectTable({ tokens, finalScore }: Props) {
  return (
    <div className="w-full bg-gray-900/70 border border-gray-800 rounded-2xl p-6 mt-8 shadow-inner backdrop-blur-md">
      <h2 className="text-lg font-semibold text-green-400 mb-3 text-center">
        Token Contribution Overview
      </h2>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm text-center">
          <thead>
            <tr className="bg-gray-800 text-gray-300">
              <th className="p-2 border-b border-gray-700">Token</th>
              <th className="p-2 border-b border-gray-700">Effect Type</th>
              <th className="p-2 border-b border-gray-700">Contribution</th>
            </tr>
          </thead>
          <tbody>
            {tokens.map((t, i) => (
              <tr
                key={i}
                className="hover:bg-gray-800/70 transition duration-150 border-b border-gray-800"
              >
                <td className="p-2 text-white font-medium">{t.token}</td>
                <td
                  className={`p-2 font-semibold ${
                    t.effect > 0
                      ? "text-green-400"
                      : t.effect < 0
                      ? "text-red-400"
                      : "text-gray-400"
                  }`}
                >
                  {t.effect > 0
                    ? "Positive"
                    : t.effect < 0
                    ? "Negative"
                    : "Neutral"}
                </td>
                <td
                  className={`p-2 font-semibold ${
                    t.effect > 0
                      ? "text-green-400"
                      : t.effect < 0
                      ? "text-red-400"
                      : "text-gray-400"
                  }`}
                >
                  {t.effect.toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-gray-300 text-sm mt-4 text-right font-semibold">
        Final Sentiment Score →{" "}
        <span
          className={`${
            finalScore > 0
              ? "text-green-400"
              : finalScore < 0
              ? "text-red-400"
              : "text-yellow-400"
          }`}
        >
          {finalScore.toFixed(2)}
        </span>
      </p>
    </div>
  );
}
