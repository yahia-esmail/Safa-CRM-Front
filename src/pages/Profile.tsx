import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/PageHeader";
import { profileApi, smtpApi } from "@/lib/services";
import { apiErrorMessage } from "@/lib/api";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuthStore } from "@/stores/auth";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

export default function Profile() {
  const { user } = useAuthStore();
  const [name, setName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPwd, setSavingPwd] = useState(false);

  const [smtp, setSmtp] = useState({ host: "", port: 587, email: "", password: "", encryption: "STARTTLS" });
  const [hasSmtp, setHasSmtp] = useState(false);
  const [savingSmtp, setSavingSmtp] = useState(false);
  const [testingSmtp, setTestingSmtp] = useState(false);

  useEffect(() => {
    profileApi
      .get()
      .then(({ data }) => {
        const u = data?.user ?? data;
        if (u?.name) setName(u.name);
        if (u?.email) setEmail(u.email);
      })
      .catch(() => {});

    smtpApi
      .get()
      .then(({ data }) => {
        if (data) {
          setSmtp({ ...data, password: "" }); // password is not returned by GET
          setHasSmtp(true);
        }
      })
      .catch(() => {});
  }, []);

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await profileApi.update({ name, email });
      toast.success("Profile updated");
    } catch (err) {
      toast.error(apiErrorMessage(err, "Failed to update profile"));
    } finally {
      setSavingProfile(false);
    }
  };

  const changePwd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    setSavingPwd(true);
    try {
      await profileApi.changePassword(currentPassword, newPassword);
      toast.success("Password changed");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      toast.error(apiErrorMessage(err, "Failed to change password"));
    } finally {
      setSavingPwd(false);
    }
  };

  const saveSmtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSmtp(true);
    try {
      if (hasSmtp) {
        await smtpApi.update(smtp);
      } else {
        await smtpApi.create(smtp);
        setHasSmtp(true);
      }
      toast.success("SMTP settings saved");
    } catch (err) {
      toast.error(apiErrorMessage(err, "Failed to save SMTP settings"));
    } finally {
      setSavingSmtp(false);
    }
  };

  const testSmtp = async () => {
    setTestingSmtp(true);
    try {
      await smtpApi.test({});
      toast.success("Test email sent successfully!");
    } catch (err) {
      toast.error(apiErrorMessage(err, "Failed to send test email"));
    } finally {
      setTestingSmtp(false);
    }
  };

  const deleteSmtp = async () => {
    try {
      await smtpApi.remove();
      setHasSmtp(false);
      setSmtp({ host: "", port: 587, email: "", password: "", encryption: "STARTTLS" });
      toast.success("SMTP settings removed");
    } catch (err) {
      toast.error(apiErrorMessage(err, "Failed to remove SMTP settings"));
    }
  };

  return (
    <div>
      <PageHeader title="My Profile" description="Manage your account details and password." />

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle>Account details</CardTitle>
            <CardDescription>Role: {user?.role}</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={saveProfile} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <Button type="submit" disabled={savingProfile}>
                {savingProfile && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                Save changes
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardHeader>
            <CardTitle>Change password</CardTitle>
            <CardDescription>Use a strong, unique password.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={changePwd} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="cur">Current password</Label>
                <Input
                  id="cur"
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="new">New password</Label>
                <Input
                  id="new"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  minLength={6}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="conf">Confirm new password</Label>
                <Input
                  id="conf"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  minLength={6}
                  required
                />
              </div>
              <Button type="submit" disabled={savingPwd}>
                {savingPwd && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                Update password
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2 mt-6">
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle>SMTP Settings</CardTitle>
            <CardDescription>Configure your personal email server for sending sales emails.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={saveSmtp} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="host">SMTP Host</Label>
                  <Input
                    id="host"
                    value={smtp.host}
                    onChange={(e) => setSmtp({ ...smtp, host: e.target.value })}
                    placeholder="smtp.gmail.com"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="port">Port</Label>
                  <Input
                    id="port"
                    type="number"
                    value={smtp.port}
                    onChange={(e) => setSmtp({ ...smtp, port: Number(e.target.value) })}
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="smtpEmail">Email Address</Label>
                  <Input
                    id="smtpEmail"
                    type="email"
                    value={smtp.email}
                    onChange={(e) => setSmtp({ ...smtp, email: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="smtpPassword">Password / App Password</Label>
                  <Input
                    id="smtpPassword"
                    type="password"
                    value={smtp.password}
                    onChange={(e) => setSmtp({ ...smtp, password: e.target.value })}
                    placeholder={hasSmtp ? "(unchanged)" : ""}
                    required={!hasSmtp}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="encryption">Encryption</Label>
                <Select
                  value={smtp.encryption}
                  onValueChange={(val) => setSmtp({ ...smtp, encryption: val })}
                >
                  <SelectTrigger id="encryption">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="NONE">None</SelectItem>
                    <SelectItem value="SSL">SSL/TLS</SelectItem>
                    <SelectItem value="STARTTLS">STARTTLS</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex gap-2">
                <Button type="submit" disabled={savingSmtp}>
                  {savingSmtp && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  Save SMTP
                </Button>
                {hasSmtp && (
                  <>
                    <Button type="button" variant="outline" onClick={testSmtp} disabled={testingSmtp}>
                      {testingSmtp && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                      Test Email
                    </Button>
                    <Button type="button" variant="destructive" onClick={deleteSmtp}>
                      Remove
                    </Button>
                  </>
                )}
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
