import React, { useState, useRef } from 'react';
import { View, Text } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '@/store';
import { addOrder } from '@/store/orderSlice';
import PageLayout, { PageLayoutRef } from '@/components/PageLayout';
import {
  Form,
  FormItem,
  Input,
  TextArea,
  Picker,
  HoverButton,
  Segmented,
} from '@nutui/nutui-react-taro';
import { Plus } from '@nutui/icons-react-taro';
import './publish.scss';

// 单位选项
const UNIT_OPTIONS = [
  { text: '吨', value: '吨' },
  { text: '斤', value: '斤' },
  { text: '公斤', value: '公斤' },
  { text: '箱', value: '箱' },
  { text: '件', value: '件' },
];

// 货源地选项
const SOURCE_LOCATION_OPTIONS = [
  { text: '全国', value: '全国' },
  { text: '黑龙江省', value: '黑龙江省' },
  { text: '吉林省', value: '吉林省' },
  { text: '辽宁省', value: '辽宁省' },
  { text: '河北省', value: '河北省' },
  { text: '河南省', value: '河南省' },
  { text: '山东省', value: '山东省' },
  { text: '江苏省', value: '江苏省' },
  { text: '浙江省', value: '浙江省' },
  { text: '安徽省', value: '安徽省' },
  { text: '湖北省', value: '湖北省' },
  { text: '湖南省', value: '湖南省' },
  { text: '广东省', value: '广东省' },
  { text: '广西', value: '广西' },
  { text: '四川省', value: '四川省' },
  { text: '云南省', value: '云南省' },
  { text: '贵州省', value: '贵州省' },
  { text: '福建省', value: '福建省' },
  { text: '江西省', value: '江西省' },
  { text: '陕西省', value: '陕西省' },
  { text: '甘肃省', value: '甘肃省' },
  { text: '新疆', value: '新疆' },
  { text: '内蒙古', value: '内蒙古' },
];

// 类型定义
type OrderType = 'purchase' | 'supply';

interface FormData {
  productName: string;
  quantity: string;
  unit: string;
  price: string;
  sourceLocation: string;
  deliveryAddress: string;
  description: string;
}

const PublishPage: React.FC = () => {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const pageLayoutRef = useRef<PageLayoutRef>(null);
  const { user } = useSelector((state: RootState) => state.user);

  // 从路由参数获取类型，默认是采购
  const [orderType, setOrderType] = useState<OrderType>(
    (router.params?.type as OrderType) || 'purchase'
  );

  const [formData, setFormData] = useState<FormData>({
    productName: '',
    quantity: '',
    unit: '吨',
    price: '',
    sourceLocation: '',
    deliveryAddress: '',
    description: '',
  });

  const [showUnitPicker, setShowUnitPicker] = useState(false);
  const [showSourcePicker, setShowSourcePicker] = useState(false);

  // 切换订单类型
  const handleTypeChange = (value: string) => {
    setOrderType(value as OrderType);
    // 切换类型时清空价格（采购单不需要价格）
    if (value === 'purchase') {
      setFormData(prev => ({ ...prev, price: '' }));
    }
  };

  // 表单验证
  const validateForm = (): boolean => {
    if (!formData.productName.trim()) {
      pageLayoutRef.current?.showErrMsg('请输入产品名称');
      return false;
    }
    if (!formData.quantity || Number(formData.quantity) <= 0) {
      pageLayoutRef.current?.showErrMsg('请输入有效的数量');
      return false;
    }
    if (orderType === 'supply' && (!formData.price || Number(formData.price) <= 0)) {
      pageLayoutRef.current?.showErrMsg('请输入有效的价格');
      return false;
    }
    if (!formData.deliveryAddress.trim()) {
      pageLayoutRef.current?.showErrMsg(
        orderType === 'purchase' ? '请输入收货地址' : '请输入发货地址'
      );
      return false;
    }
    if (!formData.description.trim()) {
      pageLayoutRef.current?.showErrMsg('请输入订单信息');
      return false;
    }
    return true;
  };

  // 发布订单
  const handlePublish = () => {
    if (!validateForm()) {
      return;
    }

    if (!user.isLoggedIn) {
      pageLayoutRef.current?.showErrMsg('请先登录');
      setTimeout(() => Taro.navigateTo({ url: '/pages/login/login' }), 1000);
      return;
    }

    // 生成唯一 ID
    const orderId = `${orderType === 'purchase' ? 'P' : 'S'}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // 构建订单对象
    const newOrder: Order = {
      id: orderId,
      productName: formData.productName.trim(),
      quantity: Number(formData.quantity),
      unit: formData.unit,
      ...(orderType === 'supply' && { price: Number(formData.price) }),
      description: formData.description.trim(),
      sourceLocation: formData.sourceLocation || (orderType === 'supply' ? '' : '全国'),
      deliveryAddress: formData.deliveryAddress.trim(),
      publisherName: `${user.username || '用户'}(${user.phone?.slice(-4) || '未知'})`,
      publisherPhone: user.phone || '',
      publishTime: '刚刚',
      type: orderType,
    };

    // 添加到 Redux store
    dispatch(addOrder(newOrder));

    pageLayoutRef.current?.showSucMsg('发布成功');
    setTimeout(() => {
      Taro.navigateBack();
    }, 1000);
  };

  const handleUnitSelect = (option: { text: string; value: string }) => {
    setFormData(prev => ({ ...prev, unit: option.value }));
    setShowUnitPicker(false);
  };

  const handleSourceSelect = (option: { text: string; value: string }) => {
    setFormData(prev => ({ ...prev, sourceLocation: option.value }));
    setShowSourcePicker(false);
  };

  const isPurchase = orderType === 'purchase';

  return (
    <PageLayout ref={pageLayoutRef} title={isPurchase ? '发布采购' : '发布供应'}>
      <View className="publish-container">
        {/* 类型切换器 */}
        <View className="type-segment">
          <Segmented
            value={orderType}
            options={[
              { label: '我要采购', value: 'purchase' },
              { label: '我要供应', value: 'supply' },
            ]}
            onChange={handleTypeChange}
          />
        </View>

        <Form>
          {/* 产品名称 */}
          <FormItem label="产品名称">
            <Input
              className="form-input"
              placeholder={isPurchase ? '例如：茶籽、红富士苹果' : '例如：有机茶籽、自家苹果'}
              value={formData.productName}
              onChange={(val) => setFormData(prev => ({ ...prev, productName: val }))}
            />
          </FormItem>

          {/* 数量和单位 */}
          <FormItem label={isPurchase ? '采购数量' : '供应数量'}>
            <View className="quantity-row">
              <Input
                className="quantity-input"
                type="number"
                placeholder="输入数量"
                value={formData.quantity}
                onChange={(val) => setFormData(prev => ({ ...prev, quantity: val }))}
              />
              <View className="unit-picker" onClick={() => setShowUnitPicker(true)}>
                <Text>{formData.unit}</Text>
                <Text className="picker-arrow">▼</Text>
              </View>
            </View>
          </FormItem>

          {/* 价格（仅供应显示） */}
          {!isPurchase && (
            <FormItem label="供应价格">
              <View className="price-row">
                <Text className="price-symbol">¥</Text>
                <Input
                  className="price-input"
                  type="number"
                  placeholder="输入单价"
                  value={formData.price}
                  onChange={(val) => setFormData(prev => ({ ...prev, price: val }))}
                />
                <View className="price-unit">/ {formData.unit}</View>
              </View>
            </FormItem>
          )}

          {/* 期望货源地（仅采购显示） */}
          {isPurchase && (
            <FormItem label="期望货源地">
              <View
                className="location-input"
                onClick={() => setShowSourcePicker(true)}
              >
                <Text className={formData.sourceLocation ? 'location-text' : 'location-placeholder'}>
                  {formData.sourceLocation || '选择货源地（可选）'}
                </Text>
                <Text className="picker-arrow">▼</Text>
              </View>
            </FormItem>
          )}

          {/* 货源地（仅供应显示） */}
          {!isPurchase && (
            <FormItem label="货源地">
              <View
                className="location-input"
                onClick={() => setShowSourcePicker(true)}
              >
                <Text className={formData.sourceLocation ? 'location-text' : 'location-placeholder'}>
                  {formData.sourceLocation || '选择货源地'}
                </Text>
                <Text className="picker-arrow">▼</Text>
              </View>
            </FormItem>
          )}

          {/* 地址 */}
          <FormItem label={isPurchase ? '收货地址' : '发货地址'}>
            <Input
              className="form-input"
              placeholder={isPurchase ? '详细收货地址' : '详细发货地址'}
              value={formData.deliveryAddress}
              onChange={(val) => setFormData(prev => ({ ...prev, deliveryAddress: val }))}
            />
          </FormItem>

          {/* 订单信息 */}
          <FormItem label="订单信息">
            <TextArea
              className="description-textarea"
              placeholder={
                isPurchase
                  ? '详细描述您的需求，如产品规格、质量要求等'
                  : '详细描述您的产品，如品种、规格、质量等级等'
              }
              value={formData.description}
              onChange={(val) => setFormData(prev => ({ ...prev, description: val }))}
              maxLength={200}
              showCount
            />
          </FormItem>
        </Form>

        {/* 发布说明 */}
        <View className={`publish-tips ${isPurchase ? 'tips-purchase' : 'tips-supply'}`}>
          <Text className="tips-title">{isPurchase ? '发布提示' : '供应提示'}</Text>
          <Text className="tips-text">• 请确保信息真实有效</Text>
          <Text className="tips-text">
            {isPurchase ? '• 详细描述有助于更快成交' : '• 清晰的产品描述吸引更多采购商'}
          </Text>
          <Text className="tips-text">
            {isPurchase ? '• 发布后供应商会主动联系您' : '• 合理定价能提高成交率'}
          </Text>
        </View>
      </View>

      {/* 悬浮发布按钮 */}
      <HoverButton
        className="publish-hover-button"
        icon={<Plus />}
        onClick={handlePublish}
      />

      {/* 单位选择器 */}
      <Picker
        visible={showUnitPicker}
        options={UNIT_OPTIONS}
        onClose={() => setShowUnitPicker(false)}
        onConfirm={(options) => handleUnitSelect(options[0])}
      />

      {/* 货源地选择器 */}
      <Picker
        visible={showSourcePicker}
        options={SOURCE_LOCATION_OPTIONS}
        onClose={() => setShowSourcePicker(false)}
        onConfirm={(options) => handleSourceSelect(options[0])}
      />
    </PageLayout>
  );
};

export default PublishPage;
