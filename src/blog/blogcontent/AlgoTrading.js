const algo_trading = {
  "id": "algo-trading-compute-challenge",
  "title": "Navigating the Computational Maze of Algorithmic Trading",
  "slug": "algorithmic-trading-compute-optimization",
  "authors": [
    { "name": "Rafael A. Diaz Cruz", "avatar": "/rafael.a.diazcruz-personal/ProfilePic.png" }
  ],
  "img": "https://picsum.photos/800/450?random=2",
  "tag": "Algorithmic Trading, Data Science, High Performance Computing",
  "description": "Exploring the exciting world of algorithmic trading, the challenges of optimizing trading strategies, and the significant compute power required to find winning parameters.",
  "published_date": "2025-07-14T11:05:00Z",
  "content_blocks": [
    {
      "id": "intro-heading",
      "type": "heading",
      "data": {
        "level": 3,
        "text": "How it all started!"
      }
    },
    {
      "id": "intro-paragraph",
      "type": "paragraph",
      "data": {
        "text": "I first became interested in algorithmic trading in 2020, when many of us were spending extended periods at home. I had just completed my bachelor's degree and accepted my first job, but the role would not begin for another couple of months. With the WallStreetBets movement gaining attention, I decided to experiment with the idea myself."
      }
    },
    {
      "id": "strategies-heading",
      "type": "heading",
      "data": {
        "level": 5,
        "text": "Life getting in the way"
      }
    },
    {
      "id": "strategies-paragraph",
      "type": "paragraph",
      "data": {
        "text": "Unfortunately, that effort was short-lived because I moved to another state and traveled frequently for work. I did not make much progress until I began my master's program at UC Davis, where I returned to the project while balancing coursework and a full-time job. It was not the simplest time to enter the field, but I was determined to keep learning."
      }
    },
    {
      "id": "trading-risk-callout",
      "type": "callout",
      "data": {
        "severity": "warning",
        "title": "Educational discussion, not financial advice",
        "text": "Backtests are imperfect: they can suffer from look-ahead bias, survivorship bias, transaction costs, slippage, and overfitting. Nothing in this article is a recommendation to buy or sell a security."
      }
    },
    {
      "id": "sma-code-example",
      "type": "code",
      "data": {
        "language": "python",
        "code": "import pandas as pd\n\ndef calculate_sma(data: pd.Series, window: int) -> pd.Series:\n    \"\"\"Calculates the Simple Moving Average.\"\"\"\n    return data.rolling(window=window).mean()\n\n# Example usage (assuming 'close_prices' is a pandas Series)\n# stock_df['SMA_50'] = calculate_sma(stock_df['close'], 50)\n# stock_df['SMA_200'] = calculate_sma(stock_df['close'], 200)"
      }
    },
    {
      "id": "compute-challenge-heading",
      "type": "heading",
      "data": {
        "level": 3,
        "text": "The Compute Conundrum: Optimizing for Success"
      }
    },
    {
      "id": "compute-challenge-paragraph-5",
      "type": "paragraph",
      "data": {
        "text": "The sample code above calculates the values needed for a moving-average strategy. A simple version generates a signal when a fast average crosses a slower average. That crossover supplies the decision rule, but a robust system must also account for costs, position sizing, risk limits, and out-of-sample testing."
      }
    },
    {
      "id": "compute-challenge-paragraph-4",
      "type": "paragraph",
      "data": {
        "text": "One early problem was the computing required to search for useful parameter combinations. Testing every possible combination quickly becomes impractical: a single strategy can produce millions or billions of configurations depending on its controls and parameter ranges."
      }
    },
    {
      "id": "sma-formula-latex",
      "type": "latex",
      "data": {
        "formula": "SMA_n = \\frac{\\sum_{i=1}^{n} P_i}{n}",
        "displayMode": true,
        "caption": "Formula for Simple Moving Average (SMA), where $P_i$ is the price at period $i$ and $n$ is the window length."
      }
    },
    {
      "id": "daily-return-formula-latex",
      "type": "latex",
      "data": {
        "formula": "R_t = \\frac{P_t - P_{t-1}}{P_{t-1}}",
        "displayMode": true,
        "caption": "Formula for Daily Return ($R_t$), where $P_t$ is the price at time $t$."
      }
    },
    {
      "id": "compute-challenge-paragraph-3",
      "type": "paragraph",
      "data": {
        "text": "This iterative process, multiplied by hundreds or thousands of parameter combinations, becomes a significant computational bottleneck. Even with access to GPUs and parallelization techniques, the sheer volume of calculations can quickly overwhelm typical hardware resources. The time it takes to run a comprehensive optimization can stretch from hours to days, making rapid iteration and deep exploration of the parameter space a constant struggle."
      }
    },
    {
      "id": "future-strategies-heading",
      "type": "heading",
      "data": {
        "level": 3,
        "text": "My future efforts: A Path to Higher Profits"
      }
    },
    {
      "id": "future-strategies-paragraph",
      "type": "paragraph",
      "data": {
        "text": "There are still many ideas I want to explore. More computing capacity would help test larger parameter spaces, but better search methods and more rigorous validation matter just as much. I also need to build the software infrastructure required to connect to an exchange and manage orders safely."
      }
    },
    {
      "id": "sma-lines-image",
      "type": "image",
      "data": {
        "src": "https://rafad900.github.io/rafael.a.diazcruz-personal/SMALines.png",
        "alt": "Two lines that cross each other",
        "caption": "Hard to see but there are two lines that cross each other. The blue line is the stock price."
      }
    },
    {
      "id": "sma-pnl-image",
      "type": "image",
      "data": {
        "src": "https://rafad900.github.io/rafael.a.diazcruz-personal/SMACrossOverPNL.png",
        "alt": "Profit and loss graph.",
        "caption": "Profit and loss graph between buy and hold vs SMA Cross Over strategy."
      }
    }
  ]
}

export default algo_trading;