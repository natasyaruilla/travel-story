import HomePage from '../pages/home/home-page';
import AboutPage from '../pages/about/about-page';
import DetailPage from '../pages/detail-page/detail-page';
import LoginPage from '../pages/auth/login-page';
import RegisterPage from '../pages/auth/register-page';
import AddPage from '../pages/add-story/add-story-page';

const routes = {
  '/': new HomePage(),
  '/about': new AboutPage(),
  '/detail/:id': new DetailPage(),
  '/login': new LoginPage(),         
  '/register': new RegisterPage(),  
  '/add': Object.assign(new AddPage(), { needsAuth: true }),
};

export default routes;
