/* eslint-disable react/no-unstable-nested-components */
/* eslint-disable react-native/no-inline-styles */
import React, { useState, useEffect } from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View, Alert } from 'react-native';
import * as ScreenOrientation from 'expo-screen-orientation';

import TestConsole from './TestConsole';

import { Pushy, PushyProvider, usePushy } from 'react-native-update';
import _updateConfig from './update.json';
const {appKey} = _updateConfig.ios;

function Home() {
  const {
    client,
    checkUpdate,
    downloadUpdate,
    switchVersionLater,
    switchVersion,
    updateInfo,
    packageVersion,
    currentHash,
    progress: {received, total} = {},
  } = usePushy();
  const [useDefaultAlert, setUseDefaultAlert] = useState(false);
  const [showTestConsole, setShowTestConsole] = useState(false);
  const [showUpdateBanner, setShowUpdateBanner] = useState(false);
  const [showUpdateSnackbar, setShowUpdateSnackbar] = useState(false);
  const [currentOrientation, setCurrentOrientation] = useState<string>('未知');
  
  // 将方向枚举转换为可读字符串
  const getOrientationString = (orientation: ScreenOrientation.Orientation) => {
    switch (orientation) {
      case ScreenOrientation.Orientation.UNKNOWN:
        return '未知';
      case ScreenOrientation.Orientation.PORTRAIT_UP:
        return '竖屏向上';
      case ScreenOrientation.Orientation.PORTRAIT_DOWN:
        return '竖屏向下';
      case ScreenOrientation.Orientation.LANDSCAPE_LEFT:
        return '横屏向左';
      case ScreenOrientation.Orientation.LANDSCAPE_RIGHT:
        return '横屏向右';
      default:
        return '未知';
    }
  };

  // 获取当前屏幕方向
  const getCurrentOrientation = async () => {
    try {
      const orientation = await ScreenOrientation.getOrientationAsync();
      setCurrentOrientation(getOrientationString(orientation));
    } catch (error) {
      console.error('获取屏幕方向失败:', error);
    }
  };

  // 监听屏幕方向变化
  useEffect(() => {
    const subscription = ScreenOrientation.addOrientationChangeListener((event) => {
      setCurrentOrientation(getOrientationString(event.orientationInfo.orientation));
    });

    // 获取当前屏幕方向
    getCurrentOrientation();

    return () => {
      subscription.remove();
    };
  }, []);

  // 锁定屏幕方向
  const lockOrientation = async (orientation: ScreenOrientation.OrientationLock) => {
    try {
      await ScreenOrientation.lockAsync(orientation);
      Alert.alert('成功', `屏幕方向已锁定为: ${orientation}`);
    } catch (error) {
      Alert.alert('错误', '锁定屏幕方向失败');
      console.error('锁定屏幕方向失败:', error);
    }
  };

  // 解锁屏幕方向
  const unlockOrientation = async () => {
    try {
      await ScreenOrientation.unlockAsync();
      Alert.alert('成功', '屏幕方向已解锁');
    } catch (error) {
      Alert.alert('错误', '解锁屏幕方向失败');
      console.error('解锁屏幕方向失败:', error);
    }
  };

  // 检查是否支持屏幕方向锁定
  const checkOrientationSupport = async () => {
    try {
      const isSupported = await ScreenOrientation.supportsOrientationLockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP);
      Alert.alert('支持状态', `设备${isSupported ? '支持' : '不支持'}屏幕方向锁定`);
    } catch (error) {
      Alert.alert('错误', '检查支持状态失败');
      console.error('检查支持状态失败:', error);
    }
  };

  // if (updateInfo) {
  //   updateInfo!.name = 'name';
  //   updateInfo!.update = true;
  // }
  const snackbarVisible =
    !useDefaultAlert && showUpdateSnackbar && updateInfo?.update;

  if (showTestConsole) {
    return (
      <TestConsole visible={true} onClose={() => setShowTestConsole(false)} />
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.welcome}>欢迎使用Pushy热更新服务</Text>
      {/* <Text style={styles.welcome}>😁热更新成功</Text> */}
      {/* 屏幕方向控制部分 */}
      <View style={styles.orientationSection}>
        <Text style={styles.sectionTitle}>屏幕方向控制</Text>
        <Text style={styles.orientationText}>当前方向: {currentOrientation}</Text>
        
        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={styles.orientationButton}
            onPress={() => lockOrientation(ScreenOrientation.OrientationLock.PORTRAIT_UP)}>
            <Text style={styles.buttonText}>锁定竖屏</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.orientationButton}
            onPress={() => lockOrientation(ScreenOrientation.OrientationLock.LANDSCAPE)}>
            <Text style={styles.buttonText}>锁定横屏</Text>
          </TouchableOpacity>
        </View>
        
        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={styles.orientationButton}
            onPress={() => lockOrientation(ScreenOrientation.OrientationLock.PORTRAIT)}>
            <Text style={styles.buttonText}>锁定竖屏(双向)</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.orientationButton}
            onPress={() => lockOrientation(ScreenOrientation.OrientationLock.ALL)}>
            <Text style={styles.buttonText}>允许所有方向</Text>
          </TouchableOpacity>
        </View>
        
        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={styles.orientationButton}
            onPress={unlockOrientation}>
            <Text style={styles.buttonText}>解锁方向</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.orientationButton}
            onPress={checkOrientationSupport}>
            <Text style={styles.buttonText}>检查支持</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* 原有的热更新功能 */}
      <View style={{flexDirection: 'row'}}>
        <TouchableOpacity
          onPress={() => {
            client?.setOptions({
              updateStrategy: !useDefaultAlert ? null : 'alwaysAlert',
            });
            setShowUpdateSnackbar(useDefaultAlert);
            setUseDefaultAlert(!useDefaultAlert);
          }}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
          }}>
          <View
            style={{
              width: 20,
              height: 20,
              borderWidth: 1,
              borderColor: '#999',
              backgroundColor: useDefaultAlert ? 'blue' : 'white',
              justifyContent: 'center',
              alignItems: 'center',
            }}>
            {useDefaultAlert && <Text style={{color: 'white'}}>✓</Text>}
          </View>
          <Text style={{marginLeft: 8}}>
            {' '}
            {useDefaultAlert ? '当前使用' : '当前不使用'}默认的alert更新提示
          </Text>
        </TouchableOpacity>
      </View>
      <Image
        resizeMode={'contain'}
        source={require('./assets/images/shezhi.png')}
        style={styles.image}
      />
      <Text style={styles.instructions}>
        这是版本一 {'\n'}
        当前原生包版本号: {packageVersion}
        {'\n'}
        当前热更新版本Hash: {currentHash || '(空)'}
        {'\n'}
      </Text>
      <Text>
        下载进度：{received} / {total}
      </Text>
      <TouchableOpacity
        onPress={() => {
          checkUpdate();
          setShowUpdateSnackbar(true);
        }}>
        <Text style={styles.instructions}>点击这里检查更新</Text>
      </TouchableOpacity>

      <TouchableOpacity
        testID="testcase"
        style={{marginTop: 15}}
        onPress={() => {
          setShowTestConsole(true);
        }}>
        <Text style={styles.instructions}>
          react-native-update版本：{client?.version}
        </Text>
      </TouchableOpacity>
      {snackbarVisible && (
        <View style={styles.overlay}>
          <View
            style={{
              width: '100%',
              backgroundColor: '#333',
              padding: 16,
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}>
            <Text style={{color: 'white'}}>
              有新版本({updateInfo.name})可用，是否更新？
            </Text>
            <View style={{flexDirection: 'row'}}>
              <TouchableOpacity
                onPress={() => setShowUpdateSnackbar(false)}
                style={{marginRight: 10}}>
                <Text style={{color: 'white'}}>取消</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={async () => {
                  setShowUpdateSnackbar(false);
                  await downloadUpdate();
                  setShowUpdateBanner(true);
                }}>
                <Text style={{color: '#2196F3'}}>更新</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}
      {showUpdateBanner && (
        <View style={styles.overlay}>
          <View
            style={{
              width: '100%',
              backgroundColor: '#fff',
              padding: 16,
              borderBottomWidth: 1,
              borderBottomColor: '#eee',
            }}>
            <View style={{flexDirection: 'row', alignItems: 'center'}}>
              <Text>更新已完成，是否立即重启？</Text>
            </View>
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'flex-end',
                marginTop: 10,
              }}>
              <TouchableOpacity
                onPress={() => {
                  switchVersionLater();
                  setShowUpdateBanner(false);
                }}
                style={{marginRight: 20}}>
                <Text style={{color: '#2196F3'}}>下次再说</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={switchVersion}>
                <Text style={{color: '#2196F3'}}>立即重启</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5FCFF',
  },
  welcome: {
    fontSize: 20,
    textAlign: 'center',
    margin: 10,
  },
  instructions: {
    textAlign: 'center',
    color: '#333333',
    marginBottom: 5,
  },
  image: {},
  orientationSection: {
    marginTop: 20,
    padding: 15,
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    width: '90%',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  orientationText: {
    fontSize: 16,
    marginBottom: 15,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginBottom: 10,
  },
  orientationButton: {
    backgroundColor: '#2196F3',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 5,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
  },
});

const pushyClient = new Pushy({
  appKey,
  debug: true,
});

export default function HomeScreen() {
  return (
    <PushyProvider client={pushyClient}>
      <Home />
    </PushyProvider>
  );
}