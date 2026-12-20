using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

[assembly: AssemblyTitle("Akuru Panel Input")]
[assembly: AssemblyProduct("Akuru Sinhala Type Tool")]
[assembly: AssemblyVersion("1.5.1.0")]

internal sealed class PanelInput : Form {
    [DllImport("user32.dll")] static extern IntPtr GetForegroundWindow();
    [DllImport("user32.dll")] static extern bool SetForegroundWindow(IntPtr window);
    [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr hwnd, out uint pid);
    [DllImport("user32.dll")] static extern bool IsWindowEnabled(IntPtr hwnd);
    [DllImport("user32.dll")] static extern uint GetClipboardSequenceNumber();
    readonly WebView2 view=new WebView2();
    readonly Timer lifetime=new Timer();
    readonly Process photoshop;
    readonly IntPtr target;
    static string WindowClass(IntPtr window){
        var name=new System.Text.StringBuilder(128);
        GetClassName(window,name,128);
        return name.ToString();
    }
    static IntPtr Canvas(Process ps){
        var main=ps.MainWindowHandle;
        EnumWindows(delegate(IntPtr w,IntPtr unused){
            uint pid;
            if(IsWindowVisible(w)&&GetWindowThreadProcessId(w,out pid)!=0&&pid==ps.Id&&
                WindowClass(w)=="Photoshop"){main=w;return false;}
            return true;
        },IntPtr.Zero);
        return main;
    }
    bool InPhotoshop(IntPtr fg){
        if(fg==Handle || fg==target || GetAncestor(fg,3)==target)return true;
        // While a flyout opens, Photoshop can give its embedded CEP host
        // foreground status. This is allowed for display only, never for paste.
        uint pid;
        Guid hostClass;
        return anchor!=IntPtr.Zero && GetWindowThreadProcessId(fg,out pid)!=0 && pid==photoshop.Id &&
            (fg==GetAncestor(anchor,2) || IsChild(fg,anchor) || Guid.TryParse(WindowClass(fg),out hostClass));
    }
    readonly Uri home;
    readonly string dir=AppDomain.CurrentDomain.BaseDirectory;
    bool pending;

    bool ValidTarget() {
        uint pid;
        return !photoshop.HasExited && target!=IntPtr.Zero && IsWindowEnabled(target)
            && GetWindowThreadProcessId(target,out pid)!=0 && pid==photoshop.Id;
    }
    // The editing surface is a child of Photoshop's own dock, so clicking
    // inside it doesn't activate a second top-level window. Never enable or
    // modify the disabled CEP palette that Photoshop uses during a Type edit.
    [DllImport("user32.dll")] static extern bool SetProcessDpiAwarenessContext(IntPtr context);
    [DllImport("user32.dll")] static extern bool IsIconic(IntPtr hwnd);
    [DllImport("user32.dll")] static extern IntPtr SetParent(IntPtr child,IntPtr parent);
    [DllImport("user32.dll")] static extern bool ScreenToClient(IntPtr parent,ref Point point);
    [DllImport("user32.dll")] static extern bool SetWindowPos(IntPtr child,IntPtr after,int x,int y,int w,int h,uint flags);
    [DllImport("user32.dll")] static extern IntPtr SetFocus(IntPtr window);
    [DllImport("user32.dll")] static extern IntPtr GetFocus();
    [DllImport("user32.dll")] static extern IntPtr GetAncestor(IntPtr hwnd,uint flag);
    [DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr hwnd);
    delegate bool Visit(IntPtr hwnd,IntPtr context);
    [DllImport("user32.dll")] static extern bool EnumWindows(Visit fn,IntPtr context);
    [DllImport("user32.dll")] static extern bool EnumChildWindows(IntPtr parent,Visit fn,IntPtr context);
    [DllImport("user32.dll")] static extern bool GetWindowRect(IntPtr hwnd,out Edges edges);
    [DllImport("user32.dll",CharSet=CharSet.Unicode)] static extern int GetClassName(IntPtr hwnd,System.Text.StringBuilder name,int length);
    [StructLayout(LayoutKind.Sequential)] struct Edges {public int left,top,right,bottom;}
    [DllImport("user32.dll")] static extern bool IsChild(IntPtr parent,IntPtr child);
    [DllImport("user32.dll")] static extern bool IsWindow(IntPtr hwnd);
    IntPtr anchor;
    Rectangle actual;
    readonly Stopwatch scan=new Stopwatch();
    readonly Stopwatch hidden=new Stopwatch();
    // The CEP visibility flag can stay true after Photoshop auto-collapses
    // the icon. Require an actual visible host at the reported client location.
    bool Matches(IntPtr w){
        Edges e;
        if(!IsWindowVisible(w)||!GetWindowRect(w,out e)||IsChild(Handle,w))return false;
        // screenX and screenY can remain at the collapsed position. Follow
        // the visible browser child, whose actual size is rounded at 125% DPI.
        if(Math.Abs(e.right-e.left-rect.Width)>5 || Math.Abs(e.bottom-e.top-rect.Height)>5 ||
            WindowClass(w)!="Chrome_RenderWidgetHostHWND")return false;
        actual=Rectangle.FromLTRB(e.left,e.top,e.right,e.bottom);
        return true;
    }
    bool Anchored(){
        if(anchor!=IntPtr.Zero && IsWindow(anchor))return Matches(anchor);
        anchor=IntPtr.Zero;
        if(scan.IsRunning && scan.ElapsedMilliseconds<160)return false;
        scan.Restart();
        Visit find=delegate(IntPtr w,IntPtr unused){
            if(Matches(w))anchor=w;
            return anchor==IntPtr.Zero;
        };
        EnumWindows(delegate(IntPtr w,IntPtr unused){
            uint pid;
            if(!IsWindowVisible(w)||GetWindowThreadProcessId(w,out pid)==0||pid!=photoshop.Id)return true;
            if(find(w,IntPtr.Zero))EnumChildWindows(w,find,IntPtr.Zero);
            return anchor==IntPtr.Zero;
        },IntPtr.Zero);
        return anchor!=IntPtr.Zero;
    }
    // Use the first Photoshop container above the disabled palette. Even
    // when a palette is resized or dragged, crop the child to its client area.
    IntPtr DockHost(){
        IntPtr host=IntPtr.Zero;
        bool palette=false;
        for(IntPtr w=GetAncestor(anchor,1);w!=IntPtr.Zero;w=GetAncestor(w,1)){
            uint pid;
            if(GetWindowThreadProcessId(w,out pid)==0 || pid!=photoshop.Id)continue;
            if(WindowClass(w)=="OWL.Palette")palette=true;
            if(!IsWindowEnabled(w)){host=IntPtr.Zero;continue;}
            if(palette && host==IntPtr.Zero)host=w;
        }
        return host;
    }
    bool Aligned(){
        Edges e;
        return IsWindowVisible(Handle) && GetWindowRect(Handle,out e)
            && e.left==actual.Left && e.top==actual.Top && e.right==actual.Right && e.bottom==actual.Bottom;
    }
    bool PlaceInDock(){
        var host=DockHost();
        if(host==IntPtr.Zero || !IsWindowVisible(host))return false;
        if(GetAncestor(Handle,1)!=host){
            HideEditor();
            SetParent(Handle,host);
            if(GetAncestor(Handle,1)!=host)return false;
        }
        if(Visible && Aligned())return true;
        var pt=actual.Location;
        if(!ScreenToClient(host,ref pt))return false;
        if(!SetWindowPos(Handle,IntPtr.Zero,pt.X,pt.Y,actual.Width,actual.Height,0x0010))return false;
        if(!Visible)Visible=true;
        return true;
    }
    readonly Stopwatch heartbeat=Stopwatch.StartNew();
    Rectangle rect;
    string state,frame;
    // Only ciphertext goes to the short-lived fallback. The key arrives via a private pipe.
    readonly string exchange=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"MrGraphic","Akuru","edit-"+Guid.NewGuid().ToString("N")+".tmp");
    void Discard(){
        try{File.Delete(exchange);}catch(IOException){}catch(UnauthorizedAccessException){}
    }
    int seq;
    readonly Stopwatch sent=new Stopwatch();
    bool warned;
    bool loaded,PageReady,received,opening,parked,sleeping;
    int edit;
    // A short suspended lease avoids launching a fresh browser for every
    // layer. A separate native deadline also works when CEP stops ticking.
    const int IdleLimit=10000;
    [StructLayout(LayoutKind.Sequential)]
    struct MemoryStatus {
        public uint size,load;
        public ulong total,available,totalPage,availablePage,totalVirtual,availableVirtual,extended;
    }
    [DllImport("kernel32.dll")] static extern bool GlobalMemoryStatusEx(ref MemoryStatus status);
    static bool RoomToReuse(){
        var status=new MemoryStatus();
        status.size=(uint)Marshal.SizeOf(typeof(MemoryStatus));
        return GlobalMemoryStatusEx(ref status) && status.load<80 && status.available>=1536UL*1024*1024;
    }
    void HideEditor(){
        if(Visible)Visible=false;
    }
    async void PauseView(){
        if(sleeping || !PageReady || Visible || IsDisposed)return;
        sleeping=true;
        try{
            bool ok=await view.CoreWebView2.TrySuspendAsync();
            if(IsDisposed || Disposing)return;
            if(!sleeping && ok)view.CoreWebView2.Resume();
            if(!ok)sleeping=false;
        }catch(Exception){sleeping=false;}
    }
    void Wake(){
        if(!sleeping)return;
        sleeping=false;
        try{view.CoreWebView2.Resume();}catch(Exception){Close();}
    }
    void Park(){
        ++edit;
        parked=true;rect=Rectangle.Empty;heartbeat.Restart();
        HideEditor();
        if(!PageReady || !loaded || !RoomToReuse()){Close();return;}
        frame=null;state=null;sent.Reset();Discard();
        loaded=received=false;
        lifetime.Interval=500;
        PauseView();
    }
    int attempts;
    void RequestState(){
        attempts++;
        Output("@path:"+Convert.ToBase64String(System.Text.Encoding.UTF8.GetBytes(exchange))+"!@ready!");
    }
    // CEP may stop draining stdout during a canvas edit. Never hold up the
    // dock's message pump or its focus changes waiting for a pipe write.
    // Drafts are complete snapshots, so keep only the newest pending draft.
    static readonly object sendGate=new object();
    static readonly System.Collections.Generic.Queue<string> controls=new System.Collections.Generic.Queue<string>();
    static readonly StreamWriter output=new StreamWriter(Console.OpenStandardOutput(),new System.Text.UTF8Encoding(false)){AutoFlush=true};
    static string latest;
    static bool writing,broken;
    static void Output(string s){
        lock(sendGate){
            if(broken)return;
            if(s.StartsWith("@sync",StringComparison.Ordinal))latest=s;
            else controls.Enqueue(s);
            if(writing)return;
            writing=true;
        }
        System.Threading.ThreadPool.QueueUserWorkItem(Drain);
    }
    static void Drain(object unused){
        while(true){
            string line;
            lock(sendGate){
                if(controls.Count!=0)line=controls.Dequeue();
                else if(latest!=null){line=latest;latest=null;}
                else{writing=false;return;}
            }
            try{output.WriteLine(line);}
            catch(IOException){
                // The encrypted handoff can still carry drafts if CEP loses stdout.
                lock(sendGate){broken=true;writing=false;controls.Clear();latest=null;}
                return;
            }
        }
    }
    protected override bool ShowWithoutActivation{get{return true;}}
    bool Fresh(){return heartbeat.ElapsedMilliseconds<900 && rect.Width>=150 && rect.Height>=100;}
    void SendState(){
        if(state==null || !PageReady || IsDisposed)return;
        view.CoreWebView2.PostWebMessageAsString("state:"+state);state=null;
    }
    readonly Stopwatch handshake=Stopwatch.StartNew();
    void Reposition(){
        if(IsDisposed || Disposing)return;
        if(parked){
            if(photoshop.HasExited || heartbeat.ElapsedMilliseconds>=IdleLimit || !RoomToReuse())Close();
            return;
        }
        if(photoshop.HasExited || heartbeat.ElapsedMilliseconds>4500){Close();return;}
        if(!received && attempts<6 && handshake.ElapsedMilliseconds>=attempts*500)RequestState();
        if(frame!=null && sent.ElapsedMilliseconds>=600){
            if(!warned){Output(frame);warned=true;}
            if(sent.ElapsedMilliseconds>1600){
                frame=null;
                if(PageReady)view.CoreWebView2.PostWebMessageAsString("unsynced");
            }
        }
        var fg=GetForegroundWindow();
        bool attached=Fresh() && Anchored();
        // A stale CEP visibility flag should never start a browser behind the canvas.
        if(attached && !opening){opening=true;OpenView();}
        if(!loaded)return;
        if(!attached || !ValidTarget() || IsIconic(target) || !IsWindowVisible(target) || !InPhotoshop(fg)){
            HideEditor();
            if(!hidden.IsRunning)hidden.Start();
            if(hidden.ElapsedMilliseconds>1200)PauseView();
            return;
        }
        hidden.Reset();Wake();
        if(!PlaceInDock())HideEditor();
    }
    void Receive(string line){
        if(IsDisposed || Disposing)return;
        if(line==null || line=="close"){Close();return;}
        if(line=="park"){Park();return;}
        if(parked){
            if(!line.StartsWith("state "))return;
            parked=false;lifetime.Interval=90;heartbeat.Restart();Wake();
        }
        if(line=="ack "+seq){
            Discard();frame=null;sent.Reset();
            if(PageReady)view.CoreWebView2.PostWebMessageAsString("synced");
            return;
        }
        if(line.StartsWith("state ") && !received){
            received=true;
            try{state=System.Text.Encoding.UTF8.GetString(Convert.FromBase64String(line.Substring(6)));SendState();}
            catch(FormatException){Close();}
            return;
        }
        if(!line.StartsWith("rect "))return;
        string[] a=line.Substring(5).Split(',');
        int x,y,w,h;
        if(a.Length!=4 || !int.TryParse(a[0],out x)||!int.TryParse(a[1],out y)||!int.TryParse(a[2],out w)||!int.TryParse(a[3],out h))return;
        if(w<0||h<0||w>16000||h>16000)return;
        var next=new Rectangle(x,y,w,h);
        bool changed=next!=rect;rect=next;heartbeat.Restart();
        if(changed)Reposition();
    }
    void Pump(){
        try{
            using(var input=new StreamReader(Console.OpenStandardInput(),System.Text.Encoding.ASCII)){
                while(true){
                    string s=input.ReadLine();
                    BeginInvoke(new Action<string>(Receive),new object[]{s});
                    if(s==null||s=="close")break;
                }
            }
        }catch(Exception){}
    }
    // Only an explicit click in this local panel can request a paste. No global
    // shortcuts, polling of keyboard input, user text on the command line or history.
    async void OnMessage(object sender,CoreWebView2WebMessageReceivedEventArgs e) {
        if(e.Source!=home.AbsoluteUri)return;
        string msg=e.TryGetWebMessageAsString();
        if(msg==null || parked)return;
        if(msg=="ready"){PageReady=true; SendState();return;}
        if(msg=="shown"){
            loaded=true; Reposition();return;}
        if(msg.StartsWith("sealed:",StringComparison.Ordinal)){
            if(frame!=null && msg.StartsWith("sealed:"+seq+":",StringComparison.Ordinal)){
                try{File.WriteAllText(exchange,msg.Substring(7),System.Text.Encoding.ASCII);}
                catch(IOException){}catch(UnauthorizedAccessException){}
            }
            return;
        }
        if(msg.StartsWith("sync:",StringComparison.Ordinal)){
            frame="@sync"+(++seq)+":"+Convert.ToBase64String(System.Text.Encoding.UTF8.GetBytes(msg.Substring(5)))+"!";
            warned=false;sent.Restart();Output(frame);return;
        }
        if(!msg.StartsWith("insert:",StringComparison.Ordinal)||pending)return;
        if(!Visible || !Fresh() || !Anchored() || !Aligned() || !InPhotoshop(GetForegroundWindow())){
            view.CoreWebView2.PostWebMessageAsString("Click in Akuru and try Update current again.");
            return;
        }
        string text=msg.Substring(7);
        if(string.IsNullOrWhiteSpace(text))return;
        int operation=edit;
        pending=true;
        string response="Click in Photoshop text, then try Update current again.";
        try {
            if(!ValidTarget())return;
            Clipboard.SetText(text.Replace("\r\n","\n").Replace("\r","\n").Replace("\n","\r\n"),TextDataFormat.UnicodeText);
            uint seq=GetClipboardSequenceNumber();
            response="Copied. Click the Type cursor in Photoshop and press Ctrl+V.";
            // Moving the keyboard focus out of a child is separate from
            // activating Photoshop. Never paste while the editor owns it.
            if(GetForegroundWindow()!=target && !SetForegroundWindow(target))return;
            if(GetForegroundWindow()==target && ContainsFocus)SetFocus(target);
            await System.Threading.Tasks.Task.Delay(125);
            if(parked || operation!=edit || !Fresh() || !ValidTarget() || GetForegroundWindow()!=target || seq!=GetClipboardSequenceNumber()
                || ContainsFocus || IsChild(Handle,GetFocus()) || Control.ModifierKeys!=Keys.None) return;
            SendKeys.SendWait("^v");
            response="sent";
        }catch(Exception){response="Unable to paste. Check the Type cursor and try again.";}
        finally{
            pending=false;
            if(operation==edit && !parked && !IsDisposed && view.CoreWebView2!=null) view.CoreWebView2.PostWebMessageAsString(response);
        }
    }
    PanelInput(Process ps){
        photoshop=ps;target=Canvas(ps);
        home=new Uri("https://akuru.invalid/index.html");
        Text="Akuru";FormBorderStyle=FormBorderStyle.None;ShowInTaskbar=false;TopLevel=false;
        StartPosition=FormStartPosition.Manual;AutoScaleMode=AutoScaleMode.None;
        BackColor=Color.FromArgb(28,30,34);Size=new Size(450,820);
        view.Dock=DockStyle.Fill;view.DefaultBackgroundColor=BackColor;
        Controls.Add(view);
        lifetime.Interval=90;lifetime.Tick+=delegate{Reposition();};
        FormClosed+=delegate{lifetime.Dispose();Discard();Application.ExitThread();};
    }
    void Start(){
        lifetime.Start();
        new System.Threading.Thread(Pump){IsBackground=true}.Start();
        RequestState();
    }
    async void OpenView(){
        try{
            string cache=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"MrGraphic","Akuru","WebView");
            var env=await CoreWebView2Environment.CreateAsync(null,cache);
            await view.EnsureCoreWebView2Async(env);
            if(IsDisposed)return;
            var web=view.CoreWebView2;
            web.Settings.AreDevToolsEnabled=false;
            web.Settings.AreHostObjectsAllowed=false;
            web.Settings.IsPasswordAutosaveEnabled=false;
            web.Settings.IsGeneralAutofillEnabled=false;
            web.SetVirtualHostNameToFolderMapping("akuru.invalid",dir,CoreWebView2HostResourceAccessKind.Deny);
            web.NavigationStarting+=delegate(object s,CoreWebView2NavigationStartingEventArgs e){if(e.Uri!=home.AbsoluteUri)e.Cancel=true;};
            web.NewWindowRequested+=delegate(object s,CoreWebView2NewWindowRequestedEventArgs e){e.Handled=true;};
            web.WebMessageReceived+=OnMessage;
            web.Navigate(home.AbsoluteUri);
        }catch(Exception){if(!IsDisposed)Close();}
    }
    [STAThread] static int Main(string[] args){
        if(args.Length!=1 || args[0]!="dock")return 1;
        try{SetProcessDpiAwarenessContext(new IntPtr(-4));}catch(EntryPointNotFoundException){}
        Application.EnableVisualStyles();Application.SetCompatibleTextRenderingDefault(false);
        Process ps=null;
        foreach(var p in Process.GetProcessesByName("Photoshop")){
            if(p.SessionId!=Process.GetCurrentProcess().SessionId || p.MainWindowHandle==IntPtr.Zero)continue;
            if(ps!=null)return 2;
            ps=p;
        }
        if(ps==null)return 3;
        bool first;
        using(var one=new System.Threading.Mutex(true,@"Local\AkuruPanelInput-"+ps.Id,out first)){
            if(!first)return 4;
            using(var panel=new PanelInput(ps)){
                var handle=panel.Handle;
                panel.BeginInvoke(new Action(panel.Start));
                Application.Run();
            }
        }
        return 0;
    }
}
