import { useState } from "react";
import { View, Text, Input } from "@tarojs/components";
import Taro from "@tarojs/taro";
import { useUserStore } from "../../stores/userStore";
import "./index.scss";

export default function LoginPage() {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [nickname, setNickname] = useState("");
  const [error, setError] = useState("");
  const login = useUserStore((s) => s.login);
  const register = useUserStore((s) => s.register);

  const handleSubmit = async () => {
    setError("");
    if (!email || !password) { setError("请填写所有必填项"); return; }
    if (isRegister && !nickname) { setError("请填写昵称"); return; }

    try {
      if (isRegister) {
        await register(email, password, nickname);
      } else {
        await login(email, password);
      }
      try {
        Taro.navigateBack();
      } catch {
        Taro.switchTab({ url: "/pages/profile/index" });
      }
    } catch (e: any) {
      setError(e.message || "操作失败");
    }
  };

  return (
    <View className="page-container">
      <View className="login-form">
        <Text className="login-title">{isRegister ? "注册账号" : "登录"}</Text>
        <Text className="login-subtitle">登录后可收藏内容、个性化推荐</Text>

        {isRegister && (
          <Input className="login-input" placeholder="昵称" value={nickname} onInput={(e) => setNickname(e.detail.value ?? (e.target as any).value)} />
        )}
        <Input className="login-input" placeholder="邮箱" value={email} onInput={(e) => setEmail(e.detail.value ?? (e.target as any).value)} />
        <Input className="login-input" placeholder="密码" password value={password} onInput={(e) => setPassword(e.detail.value ?? (e.target as any).value)} />

        {error && <Text className="login-error">{error}</Text>}

        <View className="login-btn" onClick={handleSubmit}>
          {isRegister ? "注册" : "登录"}
        </View>

        <Text className="login-switch" onClick={() => setIsRegister(!isRegister)}>
          {isRegister ? "已有账号？去登录" : "没有账号？去注册"}
        </Text>
      </View>
    </View>
  );
}
