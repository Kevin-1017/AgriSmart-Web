import React, { useState, useRef } from "react";
import { View, Text } from "@tarojs/components";
import {
  Button,
  type FormItemRuleWithoutValidator,
} from "@nutui/nutui-react-taro";
import Taro, { useRouter } from "@tarojs/taro";
import { useSelector } from "react-redux";
import { RootState } from "@/store";
import PageLayout, { PageLayoutRef } from "@/components/PageLayout";
import {
  Form,
  FormItem,
  Input,
  TextArea,
  Picker,
} from "@nutui/nutui-react-taro";
import { publishOrder } from "@/services/api/order";
import { getProductSuggestion } from "@/services/api/price-trend";
import "./publish.scss";

// 类型定义
type OrderType = "purchase" | "supply";

interface Order {
  productName: string;
  quantity: number;
  unit: string;
  price?: number;
  description: string;
  sourceLocation: string;
  publisherName: string;
  publisherPhone: string;
  deliveryAddress: string;
  publishTime: string;
  type: OrderType;
}

// 单位选项
const UNIT_OPTIONS = [
  [
    { label: "吨", value: "吨" },
    { label: "斤", value: "斤" },
    { label: "公斤", value: "公斤" },
    { label: "箱", value: "箱" },
    { label: "件", value: "件" },
  ],
];

const PublishPage: React.FC = () => {
  const router = useRouter();
  const pageLayoutRef = useRef<PageLayoutRef>(null);
  const [form] = Form.useForm();
  const user = useSelector((state: RootState) => state.user);

  // 从路由参数获取类型，默认是采购
  const orderType: OrderType = (router.params?.type as OrderType) || "purchase";

  const [showUnitPicker, setShowUnitPicker] = useState(false);
  const [predictedPrice, setPredictedPrice] = useState<string | null>(null);

  const isPurchase = orderType === "purchase";

  // 获取价格预测
  const fetchPricePrediction = async (productName: string) => {
    if (!productName?.trim() || orderType !== "supply") return;

    try {
      const res = await getProductSuggestion({
        productName: productName.trim(),
      });
      if (res && res.predictedPrice) {
        setPredictedPrice(res.predictedPrice);
      } else {
        setPredictedPrice(null);
      }
    } catch (error) {
      console.error("获取价格预测失败:", error);
      setPredictedPrice(null);
    }
  };

  // 表单验证规则
  const rules: Record<string, FormItemRuleWithoutValidator[]> = {
    productName: [
      {
        required: true,
        message: "请输入产品名称",
      },
    ],
    quantity: [
      { required: true, message: "请输入数量" },
      {
        validator: (_rule: any, value: any) => {
          return Number(value) > 0;
        },
        message: "数量必须大于 0",
      },
    ],
    unit: [{ required: true, message: "请选择计量单位" }],
    price: [
      { required: true, message: "请输入价格" },
      {
        validator: (_rule: any, value: any) => {
          return Number(value) > 0;
        },
        message: "价格必须大于 0",
      },
    ],
    sourceLocation: [{ required: true, message: "请输入货源地" }],
    deliveryAddress: [
      {
        required: true,
        message: isPurchase ? "请输入收货地址" : "请输入发货地址",
      },
    ],
    description: [{ required: true, message: "请输入订单信息" }],
  };

  // 发布订单
  const handlePublish = async (values: any) => {
    // 构建订单对象
    const newOrder: Order = {
      productName: values.productName.trim(),
      quantity: Number(values.quantity),
      unit: values.unit,
      ...(orderType === "supply" && { price: Number(values.price) }),
      description: values.description.trim(),
      sourceLocation: values.sourceLocation.trim(),
      deliveryAddress: values.deliveryAddress.trim(),
      publisherName: user.username,
      publisherPhone: user.phone,
      publishTime: String(Date.now()),
      type: orderType,
    };

    try {
      const res = await publishOrder(newOrder);
      if (res) {
        pageLayoutRef.current?.showSucMsg("发布成功");
        setTimeout(() => {
          Taro.navigateBack();
        }, 1000);
      }
    } catch (error) {
      pageLayoutRef.current?.showErrMsg("发布失败");
      return;
    }
  };

  return (
    <PageLayout
      ref={pageLayoutRef}
      title={isPurchase ? "发布采购" : "发布供应"}
    >
      <View className="publish-container">
        <View
          className={`publish-tips ${isPurchase ? "tips-purchase" : "tips-supply"}`}
        >
          <Text className="tips-title">
            {isPurchase ? "发布提示" : "供应提示"}
          </Text>
          <Text className="tips-text">• 请确保信息真实有效</Text>
          <Text className="tips-text">
            {isPurchase
              ? "• 详细描述有助于更快成交"
              : "• 清晰的产品描述吸引更多采购商"}
          </Text>
          <Text className="tips-text">
            {isPurchase
              ? "• 发布后供应商会主动联系您"
              : "• 合理定价能提高成交率"}
          </Text>
        </View>
        <View className="form-container">
          <Form
            form={form}
            labelPosition="left"
            onFinish={handlePublish}
            footer={
              <View className="form-actions">
                <Button
                  type="default"
                  className="cancel-btn"
                  onClick={() => Taro.navigateBack()}
                >
                  取消
                </Button>
                <Button
                  type="success"
                  className="submit-btn"
                  nativeType="submit"
                >
                  提交
                </Button>
              </View>
            }
          >
            <FormItem
              label="产品名称"
              name="productName"
              rules={rules.productName}
            >
              <Input
                className="form-input"
                placeholder="请输入产品名称"
                onBlur={(value) => {
                  if (value && orderType === "supply") {
                    fetchPricePrediction(value);
                  }
                }}
              />
            </FormItem>
            <FormItem
              label={isPurchase ? "采购数量" : "供应数量"}
              name="quantity"
              rules={rules.quantity}
            >
              <Input
                className="quantity-input"
                type="number"
                placeholder="输入数量"
              />
            </FormItem>
            <FormItem label="计量单位" name="unit" rules={rules.unit}>
              <Input
                placeholder="请选择"
                onClick={() => setShowUnitPicker(true)}
                readOnly
              />
            </FormItem>
            {!isPurchase && (
              <>
                <FormItem label="供应价格" name="price" rules={rules.price}>
                  <Input
                    className="price-input"
                    type="number"
                    placeholder="输入单价"
                  />
                </FormItem>
                {predictedPrice && (
                  <View className="price-prediction-tip">
                    <Text>系统预测价格：¥{predictedPrice}</Text>
                  </View>
                )}
              </>
            )}
            <FormItem
              label={isPurchase ? "期望货源地" : "货源地"}
              name="sourceLocation"
              rules={rules.sourceLocation}
            >
              <Input className="form-input" placeholder="输入货源地" />
            </FormItem>
            <FormItem
              label={isPurchase ? "收货地址" : "发货地址"}
              name="deliveryAddress"
              rules={rules.deliveryAddress}
            >
              <Input
                className="form-input"
                placeholder={isPurchase ? "详细收货地址" : "详细发货地址"}
              />
            </FormItem>
            <FormItem
              label="订单信息"
              name="description"
              rules={rules.description}
            >
              <TextArea
                className="description-textarea"
                placeholder={
                  isPurchase
                    ? "详细描述您的需求，如产品规格、质量要求等"
                    : "详细描述您的产品，如品种、规格、质量等级等"
                }
                maxLength={200}
                showCount
              />
            </FormItem>
          </Form>
        </View>
      </View>

      <Picker
        title="请选择单位"
        visible={showUnitPicker}
        options={UNIT_OPTIONS}
        onClose={() => setShowUnitPicker(false)}
        onConfirm={(_, value) => {
          form.setFieldsValue({ unit: value[0] });
          form.validateFields(["unit"]);
          setShowUnitPicker(false);
        }}
      />
    </PageLayout>
  );
};

export default PublishPage;
