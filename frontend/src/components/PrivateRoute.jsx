import {Navigate} from 'react-router-dom'


//checks whether the user is logged in or not
const PrivateRoute = ({children}) => {
    const token=localStorage.getItem('token');
    return token ? children : <Navigate to="/login" replace />;
}

export default PrivateRoute;