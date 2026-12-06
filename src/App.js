import Blog from './blog/Blog';
import AdSenseLoader from './AdSenseLoader';

function App() {
  return (
    <div className="min-h-screen bg-paper text-ink selection:bg-accent selection:text-paper">
      <AdSenseLoader />
      <Blog />
    </div>
  );
}

export default App;
