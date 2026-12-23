import StockLotes from './StockLotes';
import LoteTable from '../../components/admin/ui/LoteTable';
import './styles/admin.css';

const LotesPage = () => {
  return (
    <div className='pageContainer'>
      <LoteTable />
      <StockLotes />
    </div>
  );
};

export default LotesPage;