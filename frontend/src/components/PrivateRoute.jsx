import {Navigate} from 'react-router-dom'

const PrivateRoute = ({children}) => {
    const token=localStorage.getItem('token');
    return toKen ? children : <Navigate to="/login" replace />;
}

export default PrivateRoute;