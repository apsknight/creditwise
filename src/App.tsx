import { useState } from "react";
import "./App.css";

// Pre-defined list of popular credit cards
const popularCards = [
  "Chase Sapphire Preferred",
  "American Express Gold Card",
  "Capital One Venture Rewards",
  "Citi Double Cash Card",
  "Chase Freedom Flex",
];

function App() {
  const [cards, setCards] = useState<string[]>([]);
  const [selectedCards, setSelectedCards] = useState<string[]>([]);
  const [spend, setSpend] = useState("");
  const [result, setResult] = useState("");
  const [newCard, setNewCard] = useState("");
  const [loading, setLoading] = useState(false);

  const handleAddCard = () => {
    if (newCard && !cards.includes(newCard)) {
      setCards([...cards, newCard]);
      setNewCard("");
    }
  };

  const handleCardToggle = (card: string) => {
    setSelectedCards((prev) =>
      prev.includes(card) ? prev.filter((c) => c !== card) : [...prev, card]
    );
  };

  const handleSubmit = async () => {
    if (!spend || selectedCards.length === 0) {
      alert("Please enter a spend amount and select at least one card.");
      return;
    }
    setLoading(true);
    setResult("");

    const API_ENDPOINT = 'https://pi70y0nm9f.execute-api.us-west-2.amazonaws.com/prod/recommend';

    try {
      const response = await fetch(API_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          spend,
          cards: selectedCards,
        }),
      });

      if (!response.ok) {
        const errorBody = await response.json();
        console.error('API error:', errorBody);
        setResult("An error occurred while fetching the recommendation.");
        return;
      }

      const data = await response.json();
      setResult(data.recommendation);
    } catch (error) {
      console.error('Error calling API:', error);
      setResult("An error occurred while fetching the recommendation.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main>
      <h1>CreditWise</h1>
      <p>Your personal guide to maximizing credit card rewards.</p>

      <div className="container">
        <div className="card-management">
          <h2>Your Credit Cards</h2>
          <div className="add-card-form">
            <input
              type="text"
              value={newCard}
              onChange={(e) => setNewCard(e.target.value)}
              placeholder="Add a new card"
            />
            <button onClick={handleAddCard}>Add Card</button>
          </div>
          <h3>Popular Cards</h3>
          <div className="card-list">
            {popularCards.map((card) => (
              <div key={card} className="card-item">
                <input
                  type="checkbox"
                  id={card}
                  checked={selectedCards.includes(card)}
                  onChange={() => handleCardToggle(card)}
                />
                <label htmlFor={card}>{card}</label>
              </div>
            ))}
          </div>
          <h3>Your Added Cards</h3>
          <div className="card-list">
            {cards.map((card) => (
              <div key={card} className="card-item">
                <input
                  type="checkbox"
                  id={card}
                  checked={selectedCards.includes(card)}
                  onChange={() => handleCardToggle(card)}
                />
                <label htmlFor={card}>{card}</label>
              </div>
            ))}
          </div>
        </div>

        <div className="spend-section">
          <h2>Analyze Your Spend</h2>
          <input
            type="text"
            value={spend}
            onChange={(e) => setSpend(e.target.value)}
            placeholder="e.g., $50 at Starbucks"
          />
          <button onClick={handleSubmit} disabled={loading}>
            {loading ? "Analyzing..." : "Find the Best Card"}
          </button>
        </div>

        {result && (
          <div className="result-section">
            <h2>Recommendation</h2>
            <p>{result}</p>
          </div>
        )}
      </div>
    </main>
  );
}

export default App;
