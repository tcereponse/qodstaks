import { BrowserRouter as Router } from 'react-router-dom';
import { Level1_CentralController } from '@/Level1_CentralController/SystemGateway';
import { Level2_TransmissionNetwork } from '@/Level2_TransmissionNetwork/EventBus';
import { Level5_EndUser } from '@/Level5_EndUser/Dashboard';
import { StateManager } from '@/Level5_EndUser/StateManager';

export default function App() {
  return (
    <Level1_CentralController>
      <Level2_TransmissionNetwork>
        <StateManager>
          <Router>
            <Level5_EndUser />
          </Router>
        </StateManager>
      </Level2_TransmissionNetwork>
    </Level1_CentralController>
  );
}