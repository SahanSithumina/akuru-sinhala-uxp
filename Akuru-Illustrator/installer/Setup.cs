using System;
using System.Drawing;
using System.IO;
using System.IO.Compression;
using System.Reflection;
using System.Collections.Generic;
using System.Windows.Forms;
using System.Xml;

[assembly: AssemblyTitle("Akuru Ai Setup")]
[assembly: AssemblyProduct("Akuru for Illustrator")]
[assembly: AssemblyVersion("0.2.0.0")]

internal static class Package {
    const string Id="lk.mrgraphic.akuru.illustrator";
    static void CheckFolder(string path) {
        if(Directory.Exists(path) && (File.GetAttributes(path)&FileAttributes.ReparsePoint)!=0)
            throw new IOException("The Akuru destination is a link. Choose a standard Adobe extensions folder.");
    }
    static Dictionary<string,byte[]> Payload() {
        var files=new Dictionary<string,byte[]>(StringComparer.OrdinalIgnoreCase);
        using(var stream=Assembly.GetExecutingAssembly().GetManifestResourceStream("Akuru.zxp"))
        using(var archive=new ZipArchive(stream,ZipArchiveMode.Read)){
            foreach(ZipArchiveEntry entry in archive.Entries) {
                string name=entry.FullName.Replace('/','\\');
                if(name.EndsWith("\\")) continue;
                if(Path.IsPathRooted(name) || name.Contains("..") || name.Contains(":"))
                    throw new InvalidDataException("Invalid package path.");
                using(var source=entry.Open())
                using(var buffer=new MemoryStream()){
                    source.CopyTo(buffer);files.Add(name,buffer.ToArray());
                }
            }
        }
        foreach(string name in new[]{"CSXS\\manifest.xml","index.html","META-INF\\signatures.xml","host.jsx","panel.js","legacy.js","singlish.js","assets\\brand.png","LICENSE"})
            if(!files.ContainsKey(name)) throw new InvalidDataException("Incomplete package. Missing "+name);
        return files;
    }
    static void CheckExisting(string path, Dictionary<string,byte[]> files) {
        CheckFolder(path);
        if(!Directory.Exists(path)) return;
        foreach(string sub in Directory.GetDirectories(path)) {
            CheckFolder(sub);
            if(Directory.GetDirectories(sub).Length!=0) throw new IOException("Unexpected content in Akuru folder. Back it up before continuing.");
        }
        foreach(string item in Directory.GetFiles(path,"*",SearchOption.AllDirectories)) {
            string rel=item.Substring(path.Length+1);
            if((!files.ContainsKey(rel)) || (File.GetAttributes(item)&FileAttributes.ReparsePoint)!=0)
                throw new IOException("Unexpected files found. Back up the existing Akuru folder first.");
        }
        var manifest=Path.Combine(path,"CSXS","manifest.xml");
        if(!File.Exists(manifest)) throw new IOException("Existing folder is not an Akuru installation.");
        var xml=new XmlDocument();
        xml.XmlResolver=null;xml.Load(manifest);
        if(xml.DocumentElement.GetAttribute("ExtensionBundleId")!=Id)
            throw new IOException("A different extension uses this folder.");
    }
    static void CleanPackage(string path,Dictionary<string,byte[]> files) {
        if(!Directory.Exists(path)) return;
        CheckFolder(path);
        foreach(var name in files.Keys) {
            string file=Path.Combine(path,name);
            CheckFolder(Path.GetDirectoryName(file));
            if(File.Exists(file)) File.Delete(file);
        }
        foreach(var child in Directory.GetDirectories(path)) {
            CheckFolder(child);
            if(Directory.GetFileSystemEntries(child).Length==0) Directory.Delete(child);
        }
        if(Directory.GetFileSystemEntries(path).Length==0) Directory.Delete(path);
    }
    public static string Destination(string parent){return Path.Combine(parent,Id);}
    public static void Apply(string parent,bool remove) {
        var files=Payload();
        parent=Path.GetFullPath(parent);
        CheckFolder(parent);
        string target=Destination(parent);
        CheckExisting(target,files);
        if(remove && !Directory.Exists(target)) return;
        Directory.CreateDirectory(parent);
        string temp=target+".install-"+Guid.NewGuid().ToString("N");
        string backup=target+".previous-"+Guid.NewGuid().ToString("N");
        try {
            if(!remove) {
                Directory.CreateDirectory(temp);
                foreach(var item in files) {
                    string path=Path.Combine(temp,item.Key);
                    Directory.CreateDirectory(Path.GetDirectoryName(path));
                    File.WriteAllBytes(path,item.Value);
                }
            }
            if(Directory.Exists(target)) Directory.Move(target,backup);
            try {
                if(!remove) Directory.Move(temp,target);
            } catch {
                if(Directory.Exists(backup) && !Directory.Exists(target)) Directory.Move(backup,target);
                throw;
            }
            CleanPackage(backup,files);
        } finally {CleanPackage(temp,files);}
    }
}
#if TEST
class Test {
    static void Main(){
        string parent=Path.Combine(AppDomain.CurrentDomain.BaseDirectory,"fixture-"+Guid.NewGuid().ToString("N"));
        string path=Package.Destination(parent);
        Package.Apply(parent,false);
        Package.Apply(parent,false);
        if(!File.Exists(Path.Combine(path,"index.html")))throw new Exception("Repair failed");
        foreach(var file in Directory.GetFiles("build/stage","*",SearchOption.AllDirectories)){
            string rel=file.Substring("build/stage".Length+1);
            if(!System.Linq.Enumerable.SequenceEqual(File.ReadAllBytes(file),File.ReadAllBytes(Path.Combine(path,rel))))
                throw new Exception("Payload differs: "+rel);
        }
        Package.Apply(parent,true);
        if(Directory.Exists(path))throw new Exception("Removal failed");
        Directory.Delete(parent);
        Console.WriteLine("Isolated install, repair, byte comparison and removal passed");
    }
}
#else
class Setup:Form {
    readonly string parent=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData),"Adobe","CEP","extensions");
    readonly Label status=new Label();
    readonly Button install=new Button(),remove=new Button();
    Label Write(string text,int left,int top,int width,int height,float size,bool bold){
        Label label=new Label();
        label.Text=text;label.SetBounds(left,top,width,height);
        label.Font=new Font("Segoe UI",size,bold?FontStyle.Bold:FontStyle.Regular);
        label.ForeColor=bold?Color.White:Color.FromArgb(204,211,220);
        Controls.Add(label);return label;
    }
    void Configure(Button btn,string label,int x,int width,Color color){
        btn.SetBounds(x,285,width,42);btn.Text=label;
        btn.FlatStyle=FlatStyle.Flat;btn.FlatAppearance.BorderSize=0;
        btn.Font=new Font("Segoe UI",10,FontStyle.Bold);btn.BackColor=color;btn.ForeColor=Color.White;
        btn.Cursor=Cursors.Hand;Controls.Add(btn);
    }
    public Setup(){
        AutoScaleDimensions=new SizeF(96,96);AutoScaleMode=AutoScaleMode.Dpi;
        Text="Akuru Ai Setup";FormBorderStyle=FormBorderStyle.FixedDialog;
        ClientSize=new Size(502,354);MaximizeBox=false;MinimizeBox=false;
        StartPosition=FormStartPosition.CenterScreen;BackColor=Color.FromArgb(28,30,34);
        using(var stream=Assembly.GetExecutingAssembly().GetManifestResourceStream("Akuru.ico")) { Icon=new Icon(stream, SystemInformation.IconSize); }
        var pic=new PictureBox();
        using(var stream=Assembly.GetExecutingAssembly().GetManifestResourceStream("brand.png"))
        using(var image=Image.FromStream(stream)){pic.Image=new Bitmap(image);}
        pic.SizeMode=PictureBoxSizeMode.Zoom;pic.SetBounds(21,17,67,67);Controls.Add(pic);
        Write("Akuru Ai",96,18,320,38,21,true).ForeColor=Color.FromArgb(255,177,91);
        Write("SINHALA TYPE TOOL     /     0.2.0",99,57,330,22,9,false);
        Write("Install for Illustrator on Windows",28,103,450,28,14,true);
        Write("Installs the panel for this Windows account. Uses installed FM and ISI fonts or a Unicode preview. No fonts are installed or bundled.",29,143,443,70,10,false);
        status.SetBounds(29,218,444,58);status.Font=new Font("Segoe UI",10);
        status.ForeColor=Color.FromArgb(125,233,169);
        status.Text="Restart Illustrator after installation. Open Window > Extensions > Akuru Ai.";
        Controls.Add(status);
        Configure(remove,"Remove",30,125,Color.FromArgb(69,73,81));
        Configure(install,"Install Akuru",284,188,Color.FromArgb(153,76,24));
        remove.Enabled=Directory.Exists(Package.Destination(parent));
        if(remove.Enabled) install.Text="Repair / Update";
        install.Click+=delegate{Run(false);};
        remove.Click+=delegate{
            if(MessageBox.Show(this,"Remove the Akuru panel from this Windows account?","Akuru",MessageBoxButtons.YesNo,MessageBoxIcon.Question)==DialogResult.Yes) Run(true);
        };
    }
    void Run(bool uninstall){
        try{
            Package.Apply(parent,uninstall);
            status.Text=uninstall?"Akuru removed. Restart Illustrator to finish.":"Installed. Restart Illustrator. Click the Akuru dock icon or choose Window > Extensions > Akuru Ai when needed.";
            install.Visible=remove.Visible=false;
            Button finish=new Button();
            Configure(finish,"Finish",284,188,Color.FromArgb(33,110,74));
            finish.Click+=delegate{Close();};AcceptButton=finish;
        }catch(Exception e){MessageBox.Show(this,e.Message,"Akuru setup",MessageBoxButtons.OK,MessageBoxIcon.Error);}
    }
    [STAThread] static void Main(string[] args){
        if(args.Length==1 && args[0]=="--install"){
            try {
                Package.Apply(Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData),"Adobe","CEP","extensions"),false);
            } catch(Exception e){Console.Error.WriteLine(e.Message); Environment.ExitCode=1;}
            return;
        }
        Application.EnableVisualStyles();Application.SetCompatibleTextRenderingDefault(false);
        Application.Run(new Setup());
    }
}
#endif


