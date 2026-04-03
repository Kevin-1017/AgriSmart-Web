import { View, Text } from "@tarojs/components";
import { useNavbarHeight } from "../../hooks/useNavbarHeight";
import Taro from "@tarojs/taro";
import { ArrowLeft } from "@nutui/icons-react-taro";
import "./index.scss";

interface CustomNavbarProps {
  title?: string;
  showBack?: boolean;
}

const CustomNavbar: React.FC<CustomNavbarProps> = ({ title, showBack = false }) => {
  const { statusBarHeight, navHeight } = useNavbarHeight();

  const handleBack = () => {
    Taro.navigateBack();
  };

  return (
    <View
      className="custom-navbar"
      style={{
        height: `${navHeight}px`,
        paddingTop: `${statusBarHeight}px`,
      }}
    >
      <View className="navbar-content">
        {showBack && (
          <View className="back-btn" onClick={handleBack}>
            <ArrowLeft />
          </View>
        )}
        <Text className="my-big-title">{title}</Text>
      </View>
    </View>
  );
};

export default CustomNavbar;
