
import { getPayloadClient } from '../lib/payload';

// Helper to create Lexical JSON
const createLexicalContent = (text: string) => {
  const lines = text.split('\n');
  const children = [];

  for (let line of lines) {
    const trimmedLine = line.trim();
    if (!trimmedLine) continue;

    const processInlineFormatting = (text: string) => {
      const parts = text.split(/(\*\*.*?\*\*)/g);
      return parts.map(part => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return { type: 'text', text: part.slice(2, -2), detail: 0, format: 1, mode: 'normal', style: '', version: 1 };
        }
        return { type: 'text', text: part, detail: 0, format: 0, mode: 'normal', style: '', version: 1 };
      }).filter(node => node.text !== '');
    };

    if (trimmedLine.startsWith('#### ')) {
       children.push({ type: 'heading', tag: 'h4', format: '', indent: 0, version: 1, children: processInlineFormatting(trimmedLine.replace(/^####\s+/, '')), direction: 'ltr' });
    } else if (trimmedLine.startsWith('### ')) {
      children.push({ type: 'heading', tag: 'h3', format: '', indent: 0, version: 1, children: processInlineFormatting(trimmedLine.replace(/^###\s+/, '')), direction: 'ltr' });
    } else if (trimmedLine.startsWith('## ')) {
       children.push({ type: 'heading', tag: 'h2', format: '', indent: 0, version: 1, children: processInlineFormatting(trimmedLine.replace(/^##\s+/, '')), direction: 'ltr' });
    } else if (trimmedLine.startsWith('# ')) {
       children.push({ type: 'heading', tag: 'h1', format: '', indent: 0, version: 1, children: processInlineFormatting(trimmedLine.replace(/^#\s+/, '')), direction: 'ltr' });
    } else if (trimmedLine.match(/^\d+\.\s/)) {
        children.push({ type: 'paragraph', format: '', indent: 0, version: 1, children: processInlineFormatting(trimmedLine), direction: 'ltr' });
    } else if (trimmedLine.startsWith('* ')) {
        children.push({ type: 'paragraph', format: '', indent: 0, version: 1, children: processInlineFormatting(trimmedLine), direction: 'ltr' });
    } else {
      children.push({ type: 'paragraph', format: '', indent: 0, version: 1, children: processInlineFormatting(trimmedLine), direction: 'ltr' });
    }
  }

  return { root: { type: 'root', format: '', indent: 0, version: 1, children: children, direction: 'ltr' } };
};

const xerfForm = {
    title: { en: 'XERF Treatment Consent Form', vi: 'Biểu mẫu cam kết điều trị XERF' },
    description: {
        en: createLexicalContent('Comprehensive consent form for XERF (Exosome RF) treatments, including medical history, pre/post-care instructions, and informed consent.'),
        vi: createLexicalContent('Biểu mẫu cam kết toàn diện cho điều trị XERF (Exosome RF), bao gồm tiền sử bệnh lý, hướng dẫn chăm sóc trước/sau điều trị và cam kết.')
    },
    mediaConsentScope: 'none',
    content: {
        en: createLexicalContent(`
### XERF™ RF Patient Pre-Treatment Care Instructions
* Avoid exposure to the sun and tanning (including tanning bed and self-tanners) for at least 2-4 weeks prior to treatment.
* Use a broad-spectrum SPF 30+ daily on areas to be treated.
* Discontinue use of retinoids (Retin-A, tretinoin), glycolic/salicylic acids, and other exfoliants at least 5-7 days before treatment.
* Avoid chemical peels, microdermabrasion, or waxing in the treatment area for 1-2 weeks before the session.
* To maximize the effectiveness of your treatment, make sure to drink plenty of water in the 24–48 hours leading up to your appointment.
* Inform your provider of any metal implants, pacemakers, or defibrillators.
* Antiviral medication may be prescribed if you have a history of cold sores.
* It is recommended that hair-bearing areas within the treatment area are shaved about 1-2 days prior to treatment.
* No makeup, lotions, deodorant, or oil is allowed on the area to be treated on the day of treatment.

### XERF™ RF Patient Post Treatment Care Instructions
* Mild erythema (redness) and edema (swelling) may appear immediately following treatment and can persist for up to 1-3 days.
* Do not use a cooling or ice pack in the treatment area post treatment.
* A non-occlusive topical product, such as a gentle moisturizer can be applied to soothe the treated area. Moisturize daily.
* Increased redness may result from any activity that increases blood flow or body temperature.
* Avoid using cosmetics containing alcohol for at least 1 week after treatment.
* To minimize the risk of hyperpigmentation, avoid sun exposure. Apply a broad-spectrum sunscreen with SPF 50 or higher at all times throughout the treatment series.
* Contact your treatment provider with any questions or concerns.

### GENERAL INFORMED CONSENT
I request and authorize the designated, licensed healthcare professional, using the CYNOSURE LUTRONIC XERF, to perform the procedure.

The nature and effects of the procedure, the risks involved, as well as alternative methods of treatment have been fully explained to me by the physician or designated person and I understand them.

I have been thoroughly and completely advised regarding the procedure. I understand that the practice of medicine and surgery is not an exact science and no results have been guaranteed. I certify that no guarantees have been made by anyone regarding the procedure(s) I have requested and authorized. I understand that possible adverse effects may include but are not limited to bleeding, infection, scarring, skin contour irregularities, asymmetry, burns, allergic reaction and topical anesthesia related complications can occur and should be discussed and understood.

I understand the importance of pre-treatment and post-treatment instructions and that my failure to comply with these instructions may increase the possibility of complications.
        `),
        vi: createLexicalContent(`
### Hướng dẫn Chăm sóc Trước Điều trị XERF™ RF
* Tránh tiếp xúc ánh nắng và nhuộm da (bao gồm giường nhuộm da và kem nhuộm da) ít nhất 2-4 tuần trước khi điều trị.
* Sử dụng kem chống nắng phổ rộng SPF 30+ hàng ngày trên các vùng da điều trị.
* Ngưng sử dụng retinoids (Retin-A, tretinoin), axit glycolic/salicylic, và các chất tẩy tế bào chết khác ít nhất 5-7 ngày trước khi điều trị.
* Tránh lột da hóa học, mài da vi điểm, hoặc tẩy lông (waxing) ở vùng điều trị trong 1-2 tuần trước buổi điều trị.
* Để tối đa hóa hiệu quả điều trị, hãy uống nhiều nước trong 24–48 giờ trước cuộc hẹn.
* Thông báo cho nhà cung cấp dịch vụ về bất kỳ cấy ghép kim loại, máy tạo nhịp tim hoặc máy khử rung tim nào.
* Thuốc kháng virus có thể được kê đơn nếu bạn có tiền sử bị mụn rộp (cold sores).
* Khuyến nghị cạo lông ở các vùng có lông trong khu vực điều trị khoảng 1-2 ngày trước khi điều trị.
* Không trang điểm, bôi kem dưỡng, lăn khử mùi hoặc dầu lên vùng điều trị vào ngày điều trị.

### Hướng dẫn Chăm sóc Sau Điều trị XERF™ RF
* Ban đỏ nhẹ (đỏ da) và phù nề (sưng) có thể xuất hiện ngay sau khi điều trị và có thể kéo dài đến 1-3 ngày.
* Không sử dụng túi chườm lạnh hoặc đá lên vùng điều trị sau khi điều trị.
* Có thể bôi sản phẩm bôi ngoài da không gây bít tắc, chẳng hạn như kem dưỡng ẩm nhẹ dịu để làm dịu vùng da điều trị. Dưỡng ẩm hàng ngày.
* Đỏ da có thể tăng lên do bất kỳ hoạt động nào làm tăng lưu lượng máu hoặc nhiệt độ cơ thể.
* Tránh sử dụng mỹ phẩm chứa cồn ít nhất 1 tuần sau khi điều trị.
* Để giảm thiểu nguy cơ tăng sắc tố, tránh tiếp xúc ánh nắng. Bôi kem chống nắng phổ rộng SPF 50 hoặc cao hơn mọi lúc trong suốt liệu trình điều trị.
* Liên hệ với nhà cung cấp dịch vụ nếu có bất kỳ câu hỏi hoặc lo ngại nào.

### CAM KẾT ĐỒNG Ý ĐIỀU TRỊ
Tôi yêu cầu và ủy quyền cho chuyên gia chăm sóc sức khỏe được cấp phép, sử dụng thiết bị CYNOSURE LUTRONIC XERF, thực hiện thủ thuật cho tôi.

Bản chất và tác dụng của thủ thuật, các rủi ro liên quan, cũng như các phương pháp điều trị thay thế đã được giải thích đầy đủ cho tôi bởi bác sĩ hoặc người được chỉ định và tôi hiểu rõ chúng.

Tôi đã được tư vấn kỹ lưỡng và đầy đủ về thủ thuật. Tôi hiểu rằng y học và phẫu thuật không phải là một khoa học chính xác và không có kết quả nào được đảm bảo. Tôi xác nhận rằng không có ai đưa ra bất kỳ đảm bảo nào về (các) thủ thuật mà tôi đã yêu cầu và ủy quyền. Tôi hiểu rằng các tác dụng phụ có thể xảy ra bao gồm nhưng không giới hạn ở chảy máu, nhiễm trùng, sẹo, bất thường về đường nét da, không đối xứng, bỏng, phản ứng dị ứng và các biến chứng liên quan đến gây tê tại chỗ có thể xảy ra và cần được thảo luận và hiểu rõ.

Tôi hiểu tầm quan trọng của các hướng dẫn trước và sau điều trị và việc tôi không tuân thủ các hướng dẫn này có thể làm tăng khả năng xảy ra biến chứng.
        `)
    },
    intakeFields: [
      // Client Info
      { label: { en: 'Last Name', vi: 'Họ' }, type: 'text', required: true },
      { label: { en: 'First Name', vi: 'Tên' }, type: 'text', required: true },
      { label: { en: 'Address', vi: 'Địa chỉ' }, type: 'text', required: true },
      { label: { en: 'Date of Birth', vi: 'Ngày sinh' }, type: 'date', required: true },
      { label: { en: 'Phone Number', vi: 'Số điện thoại' }, type: 'text', required: true },
      { 
        label: { en: 'Gender', vi: 'Giới tính' }, 
        type: 'select', 
        required: true, 
        options: [
            { label: { en: 'Female', vi: 'Nữ' }, value: 'female' },
            { label: { en: 'Male', vi: 'Nam' }, value: 'male' },
            { label: { en: 'Other', vi: 'Khác' }, value: 'other' }
        ]
      },
      {
        label: { en: 'Fitzpatrick Skin Type', vi: 'Loại da Fitzpatrick' },
        type: 'select',
        required: true,
        options: [
            { label: { en: 'Type I (Pale white; always burns)', vi: 'Loại I (Da trắng nhợt; luôn cháy nắng)' }, value: 'type_1' },
            { label: { en: 'Type II (White; usually burns)', vi: 'Loại II (Da trắng; thường cháy nắng)' }, value: 'type_2' },
            { label: { en: 'Type III (White; sometimes mild burn)', vi: 'Loại III (Da trắng; thỉnh thoảng cháy nắng)' }, value: 'type_3' },
            { label: { en: 'Type IV (Moderate brown; rarely burns)', vi: 'Loại IV (Da nâu vừa; hiếm khi cháy nắng)' }, value: 'type_4' },
            { label: { en: 'Type V (Dark brown; very rarely burns)', vi: 'Loại V (Da nâu sẫm; rất hiếm khi cháy nắng)' }, value: 'type_5' },
            { label: { en: 'Type VI (Deeply pigmented; never burns)', vi: 'Loại VI (Da đen; không bao giờ cháy nắng)' }, value: 'type_6' }
        ]
      },
      { label: { en: 'Family Doctor', vi: 'Bác sĩ gia đình' }, type: 'text', required: false },
      { label: { en: 'Family Doctor Phone', vi: 'SĐT Bác sĩ' }, type: 'text', required: false },
      { label: { en: 'Pharmacy', vi: 'Nhà thuốc' }, type: 'text', required: false },
      { label: { en: 'Pharmacy Phone', vi: 'SĐT Nhà thuốc' }, type: 'text', required: false },
      { label: { en: 'Emergency Contact', vi: 'Liên hệ khẩn cấp' }, type: 'text', required: true },
      { label: { en: 'Emergency Contact Phone', vi: 'SĐT Liên hệ khẩn cấp' }, type: 'text', required: true },
      
      // Treatment Goals
      { label: { en: 'Which body area/areas or condition would you like treated?', vi: 'Vùng cơ thể hoặc tình trạng nào bạn muốn điều trị?' }, type: 'textarea', required: true },

      // Medical Questionnaire
      { label: { en: '1. Do you have ANY current or chronic medical illnesses?', vi: '1. Bạn có bất kỳ bệnh lý mãn tính hoặc hiện tại nào không?' }, type: 'boolean', required: true },
      { label: { en: 'If Yes, please list (history of heat urticaria, diabetes, autoimmune disorders, etc.)', vi: 'Nếu Có, vui lòng liệt kê (tiền sử mề đay nhiệt, tiểu đường, rối loạn tự miễn, v.v.)' }, type: 'textarea', required: false },

      { label: { en: '2. Do you have ANY current or chronic skin conditions?', vi: '2. Bạn có bất kỳ tình trạng da mãn tính hoặc hiện tại nào không?' }, type: 'boolean', required: true },
      { label: { en: 'If Yes, please list (vitiligo, eczema, melasma, psoriasis, etc.)', vi: 'Nếu Có, vui lòng liệt kê (bạch biến, chàm, nám, vảy nến, v.v.)' }, type: 'textarea', required: false },

      { label: { en: '3. Are you currently under a doctor’s care?', vi: '3. Bạn có đang được bác sĩ theo dõi không?' }, type: 'boolean', required: true },
      { label: { en: 'If Yes, for what reason?', vi: 'Nếu Có, vì lý do gì?' }, type: 'text', required: false },

      { label: { en: '4. Do you take/use ANY medications, vitamins, supplements daily?', vi: '4. Bạn có dùng thuốc, vitamin, thực phẩm chức năng hàng ngày không?' }, type: 'boolean', required: true },
      { label: { en: 'If Yes, please list', vi: 'Nếu Có, vui lòng liệt kê' }, type: 'textarea', required: false },

      { label: { en: '5. Have you ever had Gold Therapy Treatment?', vi: '5. Bạn đã từng điều trị bằng Liệu pháp Vàng chưa?' }, type: 'boolean', required: true },

      { label: { en: '6. Are there any topical products you use on your skin daily?', vi: '6. Bạn có sử dụng sản phẩm bôi da nào hàng ngày không?' }, type: 'textarea', required: false },

      { label: { en: '7. Do you take/use ANY systemic/oral steroids?', vi: '7. Bạn có dùng steroid đường uống/toàn thân không?' }, type: 'boolean', required: true },

      { label: { en: '8. Do you have ANY allergies (medications, foods, latex)?', vi: '8. Bạn có dị ứng nào không (thuốc, thực phẩm, cao su)?' }, type: 'boolean', required: true },
      { label: { en: 'If Yes, please list', vi: 'Nếu Có, vui lòng liệt kê' }, type: 'text', required: false },

      { label: { en: '9. (For women) Are you or could you be pregnant?', vi: '9. (Nữ) Bạn có đang mang thai hoặc nghi ngờ mang thai không?' }, type: 'boolean', required: false },

      { label: { en: '10. (For women) Are menstrual periods regular / PCOS?', vi: '10. (Nữ) Chu kỳ kinh nguyệt có đều không / Đa nang buồng trứng?' }, type: 'boolean', required: false },

      { label: { en: '11. History of herpes I or II in treatment area?', vi: '11. Tiền sử Herpes I hoặc II ở vùng điều trị?' }, type: 'boolean', required: true },

      { label: { en: '12. History of keloid scarring?', vi: '12. Tiền sử sẹo lồi?' }, type: 'boolean', required: true },

      { label: { en: '13. History of light induced seizures?', vi: '13. Tiền sử co giật do ánh sáng?' }, type: 'boolean', required: true },

      { label: { en: '14. Open sores or lesions?', vi: '14. Có vết thương hở hoặc tổn thương da không?' }, type: 'boolean', required: true },

      { label: { en: '15. History of radiation therapy in treatment area?', vi: '15. Tiền sử xạ trị ở vùng điều trị?' }, type: 'boolean', required: true },

      { label: { en: '16. Used anticoagulants/blood thinners in last 6 months?', vi: '16. Dùng thuốc chống đông/loãng máu trong 6 tháng qua?' }, type: 'boolean', required: true },
      { label: { en: 'If Yes, please list product and date', vi: 'Nếu Có, vui lòng liệt kê sản phẩm và ngày' }, type: 'text', required: false },

      { label: { en: '17. Used glycolic/AHA/BHA/exfoliants in last 3 months?', vi: '17. Dùng glycolic/AHA/BHA/tẩy da chết trong 3 tháng qua?' }, type: 'boolean', required: true },
      { label: { en: 'If Yes, please list product and date', vi: 'Nếu Có, vui lòng liệt kê sản phẩm và ngày' }, type: 'text', required: false },

      { label: { en: '18. Permanent make-up, tattoos, implants, fillers?', vi: '18. Trang điểm vĩnh viễn, hình xăm, cấy ghép, filler?' }, type: 'boolean', required: true },
      { label: { en: 'If Yes, list locations and dates', vi: 'Nếu Có, liệt kê vị trí và ngày tháng' }, type: 'text', required: false },

      { label: { en: '19. Botulinum (Botox/Dysport)?', vi: '19. Botulinum (Botox/Dysport)?' }, type: 'boolean', required: true },
      { label: { en: 'If Yes, list locations and dates', vi: 'Nếu Có, liệt kê vị trí và ngày tháng' }, type: 'text', required: false },

      { label: { en: '20. Accutane (last 12 months)?', vi: '20. Accutane (12 tháng qua)?' }, type: 'boolean', required: true },

      { label: { en: '21. Tretinoin (Retin-A) (last 6 months)?', vi: '21. Tretinoin (Retin-A) (6 tháng qua)?' }, type: 'boolean', required: true },

      { label: { en: '22. Unprotected sun exposure/tanning (last 4-6 weeks)?', vi: '22. Tiếp xúc nắng không bảo vệ/nhuộm da (4-6 tuần qua)?' }, type: 'boolean', required: true },

      // Consent
      { label: { en: 'I agree to have photographs taken of the area to be treated', vi: 'Tôi đồng ý chụp ảnh vùng điều trị' }, type: 'boolean', required: true },
      
      { label: { en: 'Signature', vi: 'Chữ ký' }, type: 'text', required: true },
      { label: { en: 'Date', vi: 'Ngày' }, type: 'date', required: true },

      // Staff Section
      { label: { en: 'Fitzpatrick Skin Type', vi: 'Loại da Fitzpatrick' }, type: 'text', required: false },
      { label: { en: 'Treatment Notes', vi: 'Ghi chú điều trị' }, type: 'textarea', required: false }
    ]
};

async function fixXerf() {
  const payload = await getPayloadClient();
  console.log('🔧 Fixing XERF Form...');

  // Find the "XERF Treatment Consent Form"
  const existing = await payload.find({
    collection: 'consent-forms',
    where: {
        'title.en': { equals: 'XERF Treatment Consent Form' }
    }
  });

  if (existing.totalDocs > 0) {
      const docId = existing.docs[0].id;
      console.log(`Found "XERF Treatment Consent Form" (ID: ${docId}). Updating fields...`);

      // Update EN
      const updatedEn = await payload.update({
        collection: 'consent-forms',
        id: docId,
        data: {
            title: xerfForm.title.en,
            description: xerfForm.description.en,
            mediaConsentScope: xerfForm.mediaConsentScope,
            content: xerfForm.content.en,
            intakeFields: xerfForm.intakeFields.map(f => ({
                label: f.label.en,
                type: f.type,
                required: f.required,
                options: f.options?.map(o => ({ label: o.label.en, value: o.value }))
            }))
        },
        locale: 'en'
      });

      // Update VI (Preserving IDs from EN update)
      const createdFields = updatedEn.intakeFields || [];

      await payload.update({
        collection: 'consent-forms',
        id: docId,
        data: {
            title: xerfForm.title.vi,
            description: xerfForm.description.vi,
            content: xerfForm.content.vi,
            intakeFields: createdFields.map((field: any, index: number) => {
                const originalDef = xerfForm.intakeFields[index];
                return {
                    id: field.id,
                    label: originalDef.label.vi,
                    type: originalDef.type,
                    required: originalDef.required,
                    options: field.options?.map((opt: any, optIndex: number) => ({
                        id: opt.id,
                        label: originalDef.options?.[optIndex]?.label.vi,
                        value: originalDef.options?.[optIndex]?.value
                    }))
                };
            })
        },
        locale: 'vi'
      });

      console.log(`✅ Successfully updated: ${xerfForm.title.en}`);
  } else {
      console.log('⚠️ Form not found. Creating...');
      // ... creation logic if needed, but we expect it to exist now
  }

  process.exit(0);
}

fixXerf();
