import * as React from 'react';
import AppTheme from '../shared-theme/AppTheme';
import Footer from './components/Footer';
import Navigation from './components/Navigation';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import PortfolioHome from './components/PortfolioHome';

const BlogPost = React.lazy(() => import('./components/BlogPost'));
const MolecularViewerPage = React.lazy(() => import('./components/Molecular/MolecularViewerPage'));
const AboutMe = React.lazy(() => import('./aboutme/aboutme'));
const Contact = React.lazy(() => import('./components/Contact'));
const LocalChat = React.lazy(() => import('./components/LocalChat'));
const Home = React.lazy(() => import('./components/Home'));
const MainContent = React.lazy(() => import('./components/MainContent'));
const QMCExplorer = React.lazy(() => import('./components/Molecular/QMCExplorer'));
const AgentDebate = React.lazy(() => import('./components/AgentDebate'));
const MatrixPage = React.lazy(() => import('./components/MatrixPage'));
const CityDrive = React.lazy(() => import('./components/CityDrive'));
const Web3Lab = React.lazy(() => import('./components/Web3Lab'));
const LinuxSystemLab = React.lazy(() => import('./components/LinuxSystemLab'));
const LinuxContributions = React.lazy(() => import('./components/LinuxContributions'));
const MarketSimulator = React.lazy(() => import('./components/MarketSimulator'));
const LiveWorld = React.lazy(() => import('./components/LiveWorld'));
const BedroomScene = React.lazy(() => import('./components/BedroomScene'));

function lazyPage(element, message) {
  return <React.Suspense fallback={<div>{message}</div>}>{element}</React.Suspense>;
}

export default function Blog(props) {
  const [chatMessages, setChatMessages] = React.useState([]);
  return (
    <AppTheme {...props}>
      <Router basename="/rafael.a.diazcruz-personal">
        <Navigation />
        <main className="mx-auto flex min-h-[72vh] w-full max-w-6xl flex-col px-5 pb-20 pt-32 text-ink sm:px-8 lg:pt-36">
          <React.Suspense fallback={<div>Loading...</div>}>
            <Routes>
              <Route path="/" element={<PortfolioHome />} />
              <Route
                path="/chat"
                element={<LocalChat messages={chatMessages} setMessages={setChatMessages} />}
              />
              <Route
                path="/contributions/linux"
                element={lazyPage(<LinuxContributions />, 'Loading contribution...')}
              />
              <Route path="/workbench" element={<Home />} />
              <Route path="/articles" element={<MainContent />} />
              <Route path="/blog" element={<BlogPost />} />
              <Route path="/molecular" element={<MolecularViewerPage />} />
              <Route path="/qmc" element={lazyPage(<QMCExplorer />, 'Loading explorer...')} />
              <Route path="/debate" element={lazyPage(<AgentDebate />, 'Loading debate...')} />
              <Route path="/matrix" element={lazyPage(<MatrixPage />, 'Loading animation...')} />
              <Route path="/drive" element={lazyPage(<CityDrive />, 'Generating city...')} />
              <Route path="/web3" element={lazyPage(<Web3Lab />, 'Connecting to the chain...')} />
              <Route path="/linux" element={lazyPage(<LinuxSystemLab />, 'Booting system model...')} />
              <Route path="/market" element={lazyPage(<MarketSimulator />, 'Opening simulated market...')} />
              <Route path="/live" element={lazyPage(<LiveWorld />, 'Connecting public feeds...')} />
              <Route path="/bedroom" element={lazyPage(<BedroomScene />, 'Preparing the room...')} />
              <Route path="/aboutme" element={<AboutMe />} />
              <Route path="/contact" element={<Contact />} />
            </Routes>
          </React.Suspense>
        </main>
        <Footer />
      </Router>
    </AppTheme>
  );
}
