import { View, Text } from "@tarojs/components";
import { useNavbarHeight } from "../../hooks/useNavbarHeight";
import "./index.scss";

interface CustomNavbarProps {
  title?: string;
}

const CustomNavbar: React.FC<CustomNavbarProps> = ({ title }) => {
  const { statusBarHeight, navHeight } = useNavbarHeight();

  return (
    <View
      className="custom-navbar"
      style={{
        height: `${navHeight}px`,
        paddingTop: `${statusBarHeight}px`,
      }}
    >
      <View className="navbar-content">
        <Text className="my-big-title">{title}</Text>
      </View>
    </View>
  );
};

export default CustomNavbar;
