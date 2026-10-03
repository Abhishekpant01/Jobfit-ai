import { useOutletContext } from "react-router-dom";
import CategoryGrid from "../components/home";

const HomePage = () => {
  const { searchTerm } = useOutletContext();

  return (
    <CategoryGrid searchTerm={searchTerm} />
  );
};

export default HomePage;