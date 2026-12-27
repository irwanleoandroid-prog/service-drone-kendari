function invoiceSheet(){return document.querySelector(".sheet")}
function invoiceFilename(){return ((document.title||"Invoice-Service-Drone").replace(/[\\/:*?"<>|]+/g,"-"))+".pdf"}
function invoiceOptions(){return {margin:8,image:{type:"jpeg",quality:.96},html2canvas:{scale:1.5,useCORS:true,backgroundColor:"#ffffff",logging:false},jsPDF:{unit:"mm",format:"a4",orientation:"portrait"},pagebreak:{mode:["css","legacy"]}}}
async function invoiceBuildPdf(){
  if(typeof window.html2pdf!=="function") throw new Error("Pustaka PDF belum termuat. Pastikan html2pdf.bundle.min.js sudah ada di repository GitHub.");
  const sheet=invoiceSheet();
  if(!sheet) throw new Error("Isi invoice tidak ditemukan.");
  const blob=await window.html2pdf().set(invoiceOptions()).from(sheet).outputPdf("blob");
  if(!blob||blob.size<500) throw new Error("PDF invoice gagal dibuat.");
  return blob;
}
function invoiceOfferDownload(blob,filename,message){
  const url=URL.createObjectURL(blob);
  let link=document.getElementById("invoicePdfDownload");
  if(!link){
    link=document.createElement("a");link.id="invoicePdfDownload";link.className="invoice-pdf-download";
    link.style.cssText="display:block;margin:12px auto;padding:14px 18px;background:#0f766e;color:#fff;text-align:center;border-radius:10px;width:max-content;font-weight:bold;text-decoration:none";
    document.querySelector(".toolbar").appendChild(link);
  }
  link.href=url;link.download=filename;link.textContent="⬇ Unduh PDF Invoice";
  link.target="_blank";
  alert(message||"PDF sudah dibuat. Tekan tombol Unduh PDF untuk membuka atau menyimpan berkas.");
}
async function invoiceSavePdf(btn){ if(btn.disabled)return;
  btn.disabled=true;const label=btn.textContent;btn.textContent="Menyiapkan PDF...";
  try{
    const blob=await invoiceBuildPdf(),filename=invoiceFilename();
    const file=new File([blob],filename,{type:"application/pdf"});
    if(navigator.share&&navigator.canShare&&navigator.canShare({files:[file]})){
      await navigator.share({files:[file],title:"Invoice Service Drone Kendari"});
    }else{
      invoiceOfferDownload(blob,filename,"PDF invoice berhasil dibuat. Gunakan tombol Unduh PDF yang muncul untuk membuka atau menyimpan berkas.");
    }
  }catch(e){if(!e||e.name!=="AbortError")alert((e&&e.message)||"Gagal membuat PDF invoice.");}
  finally{btn.disabled=false;btn.textContent=label;}
}
async function invoiceShareWhatsApp(btn){if(btn.disabled)return;
  btn.disabled=true;const label=btn.textContent;btn.textContent="Menyiapkan...";
  try{
    const blob=await invoiceBuildPdf(),filename=invoiceFilename();
    const file=new File([blob],filename,{type:"application/pdf"});
    const text="Halo, berikut invoice tagihan Service Drone Kendari. Terima kasih.";
    if(navigator.share&&navigator.canShare&&navigator.canShare({files:[file]})){
      await navigator.share({files:[file],title:"Invoice Service Drone Kendari",text:text});
    }else{
      invoiceOfferDownload(blob,filename,"PDF sudah dibuat. Simpan PDF terlebih dahulu, lalu lampirkan di WhatsApp.");
      window.open("https://wa.me/?text="+encodeURIComponent(text),"_blank");
    }
  }catch(e){if(!e||e.name!=="AbortError")alert((e&&e.message)||"Gagal menyiapkan invoice untuk WhatsApp.");}
  finally{btn.disabled=false;btn.textContent=label;}
}
function invoiceClose(){
  try{window.close()}catch(e){}
  setTimeout(function(){
    if(!window.closed){
      if(history.length>1)history.back();
      else alert("Invoice sudah selesai. Silakan tutup tab invoice untuk kembali ke aplikasi.");
    }
  },300);
}
