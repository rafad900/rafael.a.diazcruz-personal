import * as React from 'react';
import AppTheme from '../shared-theme/AppTheme';
import MainContent from './components/MainContent';
import Home from './components/Home';
import Footer from './components/Footer';
import Navigation from './components/Navigation';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import BlogPost from './components/BlogPost';
import MolecularViewerPage from './components/Molecular/MolecularViewerPage';
import AboutMe from './aboutme/aboutme';
import LocalChat from './components/LocalChat';
import PortfolioHome from './components/PortfolioHome';

const QMCExplorer = React.lazy(() => import('./components/Molecular/QMCExplorer'));
const AgentDebate = React.lazy(() => import('./components/AgentDebate'));
const MatrixPage = React.lazy(() => import('./components/MatrixPage'));
const CityDrive = React.lazy(() => import('./components/CityDrive'));
const Web3Lab = React.lazy(() => import('./components/Web3Lab'));
const LinuxSystemLab = React.lazy(() => import('./components/LinuxSystemLab'));
const LinuxContributions = React.lazy(() => import('./components/LinuxContributions'));

export default function Blog(props) {
  const [chatMessages, setChatMessages] = React.useState([]);
  return (
    <AppTheme {...props}>
      <Router basename="/rafael.a.diazcruz-personal">
        <Navigation />
        <main className="mx-auto flex min-h-[72vh] w-full max-w-6xl flex-col px-5 pb-20 pt-32 text-ink sm:px-8 lg:pt-36">
          <Routes>
            <Route path="/" element={<PortfolioHome />} />
            <Route
              path="/chat"
              element={<LocalChat messages={chatMessages} setMessages={setChatMessages} />}
            />
            <Route
              path="/contributions/linux"
              element={
                <React.Suspense fallback={<div>Loading contribution...</div>}>
                  <LinuxContributions />
                </React.Suspense>
              }
            />
            <Route path="/workbench" element={<Home />} />
            <Route path="/articles" element={<MainContent />} />
            <Route path="/blog" element={<BlogPost />} />
            <Route path="/molecular" element={<MolecularViewerPage />} />
            <Route
              path="/qmc"
              element={
                <React.Suspense fallback={<div>Loading explorer...</div>}>
                  <QMCExplorer />
                </React.Suspense>
              }
            />
            <Route
              path="/debate"
              element={
                <React.Suspense fallback={<div>Loading debate...</div>}>
                  <AgentDebate />
                </React.Suspense>
              }
            />
            <Route
              path="/matrix"
              element={
                <React.Suspense fallback={<div>Loading animation...</div>}>
                  <MatrixPage />
                </React.Suspense>
              }
            />
            <Route
              path="/drive"
              element={
                <React.Suspense fallback={<div>Generating city...</div>}>
                  <CityDrive />
                </React.Suspense>
              }
            />
            <Route
              path="/web3"
              element={
                <React.Suspense fallback={<div>Connecting to the chain...</div>}>
                  <Web3Lab />
                </React.Suspense>
              }
            />
            <Route
              path="/linux"
              element={
                <React.Suspense fallback={<div>Booting system model...</div>}>
                  <LinuxSystemLab />
                </React.Suspense>
              }
            />
            <Route path="/aboutme" element={<AboutMe />} />
          </Routes>
        </main>
        <Footer />
      </Router>
    </AppTheme>
  );
}
