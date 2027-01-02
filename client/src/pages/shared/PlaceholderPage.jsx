import PageHeader from '../../components/common/PageHeader';
import PendingNotice from '../../components/common/PendingNotice';

// Renders a page whose backend API is still missing. Pass a config from config/placeholders.js.
export default function PlaceholderPage({ config, children }) {
  return (
    <>
      <PageHeader title={config.title} subtitle={config.subtitle} />
      <PendingNotice endpoints={config.endpoints} features={config.features} />
      {children}
    </>
  );
}
