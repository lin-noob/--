var Main = {
  data() {
    return {
      navList: [
        {
          label: "EMS Overview",
          children: [
            { label: "Full-Scale Services" },
            { label: "Manufacturing Process" },
            { label: "Industry Serves" },
            { label: "Customer Stories" },
          ],
        },
        {
          label: "Advanced Assembly Solutions",
          children: [
            { label: "PCB Assembly" },
            { label: "Box Build Assembly" },
            { label: "Why Partner?" },
            { label: "Get Quote" },
          ],
        },
        {
          label: "Testing & Inspection",
          children: [
            // { label: "Full-cycle Testing and Inspection Solutions" },
            { label: "Capabilities" },
            { label: "Manufacturing Process" },
          ],
        },
        {
          label: "Quality Management",
          children: [
            { label: "Key Considerations" },
            { label: "Certifications" },
            { label: "Rigorous Testing" },
          ],
        },
      ],
      activeMainIndex: 0,
      activeSubIndex: [0, 0], // 当前高亮子菜单
      isFixed: false,
      navbarWidth: "1200px",
      fullScaleServices: [
        {
          alt: "Design & Engineering Services",
          title: "Design & Engineering",
          subTitle:
            "Covers <span>Product Concept, Requirements Analysis, Circuit Design, PCB Layout, Firmware/Software Development</span>, and <span>Testing Strategy</span>. PCBCart's expert team ensures efficient, high-performance, and cost-optimized electronic product development for rapid manufacturing.",
        },
        {
          alt: "Procurement & Supply Chain Management Services",
          title: "Procurement & Supply Chain Management",
          subTitle:
            "Enhances efficiency and cost-effectiveness by strategically selecting reliable <span>vendors, procuring materials</span> cost-effectively, <span>managing inventory levels</span>, and ensuring timely, cost-efficient <span>logistics</span>.",
        },
        {
          alt: "NPI & Prototype Services",
          title: "NPI & Prototype",
          subTitle:
            "Excels in product development, innovative design, rapid prototyping, and thorough verification. Our commitment to quality in volume production, along with efficient logistics, ensures timely delivery and a smooth transition from concept to finished product.",
        },
        {
          alt: "Advanced Assembly Solutions",
          title: "Advanced Assembly Solutions",
          subTitle:
            "Delivers high-quality electronic assembly through key services: PCB fabrication to customer specifications, precise component placement (SMT and THT), and comprehensive box build assembly of finished products.",
        },
        {
          alt: "Testing & Inspection Services",
          title: "Testing & Inspection",
          subTitle:
            "Guarantees high-quality and dependable products through functional testing to verify performance, in-circuit testing (ICT) to assess PCB components, system-level testing for complete system evaluation, and reliability testing to ensure long-term durability.",
        },
        {
          alt: "R&D Support Services",
          title: "R&D Support",
          subTitle:
            "Three R&D support options: full-cycle solutions for complete development, collaborative services for early-stage design partnership, and technical support for specific needs like PCB layout and component alternatives.",
        },
        {
          alt: "Quality Management Services",
          title: "Quality Management",
          subTitle:
            "Our quality commitment is demonstrated through Quality Control, Quality Assurance (ISO 9001:2008, UL, RoHS certified), and Continuous Improvement, supported by rigorous multi-stage inspections with advanced X-ray analysis for immediate defect detection.",
        },
        {
          alt: "After-Sales Services",
          title: "After-Sales Service",
          subTitle:
            "Ensures customer satisfaction through Repair & Support for post-purchase product maintenance and Return Management for easy exchanges or refunds of unsatisfactory items.",
        },
      ],
      isScrolling: false, // 添加滚动状态标记
      scrollTimer: null, // 添加滚动定时器
      isWideScreen: window.innerWidth > 1440,

      fullCycleSolutions: [
        {
          alt: "",
          title: "Main Products",
          subTitle: "3D AOI",
        },
        {
          alt: "",
          title: "Main Products",
          subTitle: "X-RAY",
        },
        {
          alt: "",
          title: "Main capabilities",
          subTitle: "Fly probe testing",
        },
      ],

      capabilities: [
        {
          title: "Functional Testing",
          subTitle:
            "Functional testing ensures that the product functions as intended in real-world scenarios. This step evaluates the electronic assembly's performance, verifying whether it operates correctly under specified conditions. It's crucial for detecting faults that could affect the functionality, such as improper connections or faulty components. Without thorough functional testing, you run the risk of releasing a product that doesn't meet user expectations or industry standards.",
        },
        {
          title: "In-Circuit Testing (ICT)",
          subTitle:
            "In-circuit testing focuses on testing the individual components of the circuit board while it is still in its unassembled state. This is particularly important for detecting issues like component misplacements, open circuits, or short circuits. ICT is often one of the first tests conducted after assembly and plays a vital role in identifying defects early, saving time and cost on repairs later in the manufacturing process.",
        },
        {
          title: "Automated Optical Inspection (AOI)",
          subTitle:
            "Automated Optical Inspection (AOI) uses high-resolution cameras to visually inspect the PCB for soldering defects, component misalignments, or missing parts. This non-invasive method allows for the detection of small faults that might be missed by the human eye. AOI helps ensure the physical integrity of the assembly and is often performed after soldering to verify the quality of the board before it moves on to the next stage.",
        },
        {
          title: "X-ray Inspection",
          subTitle:
            "X-ray inspection is essential for evaluating the quality of solder joints, especially in BGA (Ball Grid Array) and other components that are not visible from the surface. X-ray inspection allows manufacturers to see beneath the components and identify potential issues like poor solder joints or internal cracks that could affect performance. This process is critical for high-density boards where other testing methods might not provide adequate insight.",
        },
        {
          title: "Burn-in Testing",
          subTitle:
            "Functional testing ensures that the product functions as intended in real-world scenarios. This step evaluates the electronic assembly's performance, verifying whether it operates correctly under specified conditions. It's crucial for detecting faults that could affect the functionality, such as improper connections or faulty components. Without thorough functional testing, you run the risk of releasing a product that doesn't meet user expectations or industry standards.",
        },
        {
          title: "Environmental Testing",
          subTitle:
            "Environmental testing simulates real-world environmental conditions like humidity, extreme temperatures, or vibration to ensure the product can withstand harsh operating environments. This type of testing is particularly relevant for products used in industries such as aerospace, automotive, or outdoor equipment. It helps manufacturers verify that their products will perform reliably regardless of environmental factors, avoiding costly failures in the field.",
        },
      ],

      manufacturing: [
        {
          class: "item-right",
          title: "01.｜Incoming Quality Control (IQC)",
          subTitle:
            "Incoming Quality Control ensures that all raw materials, components, and parts meet predefined quality standards before entering production. This step includes visual inspections, sample measurements, and validation of supplier certifications to ensure that only qualified materials are used in manufacturing.",
        },
        {
          class: "item-right",
          title: "02.｜Solder Paste Inspection (SPI)",
          subTitle:
            "Solder Paste Inspection is conducted right after the stencil printing process. It checks the quality, volume, and alignment of the solder paste applied to PCB pads. This step ensures that the foundation for reliable solder joints is set, preventing issues like insufficient paste volume or poor paste release.",
        },
        {
          class: "item-bottom",
          title: "03.｜First-Off Inspection",
          subTitle:
            "The First-Off Inspection evaluates the first unit of a production run. It checks the SMT assembly, solder quality, and alignment against IPC standards. Any identified issues are addressed before mass production begins, ensuring that the process is on track and up to standard from the very start.",
        },
        {
          class: "item-bottom",
          title: "06.｜Post-Reflow Inspection (AOI)",
          subTitle:
            "After reflow soldering, another round of AOI is performed to inspect the soldered PCB for defects like cold solder joints, solder bridges, and component misplacement. This step ensures that defects are caught before the board proceeds to more costly or complex tests, improving yield and reducing rework.",
        },
        {
          class: "item-left",
          title: "05.｜Reflow Profiling Validation",
          subTitle:
            "Reflow profiling checks the thermal conditions during the soldering process to ensure that the solder joints are formed correctly. It validates the temperature ramp-up, peak, and cool-down phases, ensuring the board and components are subjected to ideal thermal cycles for reliable solder joints.",
        },
        {
          class: "item-left",
          title: "04.｜Pre-Reflow Inspection(AOI)",
          subTitle:
            "Automated Optical Inspection (AOI) is performed after component placement but before the reflow soldering process. It detects any misalignments, incorrect component placements, or missing components. This early detection ensures that components are correctly placed and ready for soldering.",
        },
        {
          class: "item-right",
          title: "07.｜In-Circuit Testing (ICT)",
          subTitle:
            "In-Circuit Testing (ICT) is performed to verify the electrical integrity of the populated PCB. This testing probes the board to check for open circuits, shorts, wrong components, and proper solder joint quality. ICT ensures that the board functions correctly electrically before moving to functional testing.",
        },
        {
          class: "item-right",
          title: "08.｜Functional Testing (FCT)",
          subTitle:
            "Functional Testing simulates real-world operating conditions by applying power to the PCB and running diagnostic software. This test validates that the board performs as intended, ensuring all components work together seamlessly and meet customer specifications.",
        },
        {
          class: "item-bottom",
          title: "09.｜System-Level Testing (SLT)",
          subTitle:
            "System-Level Testing involves checking the fully assembled product, including hardware and firmware, in actual usage scenarios. It ensures end-to-end functionality, checking for proper interaction between components and subsystems to ensure the product operates as designed.",
        },
        {
          class: "item-bottom",
          title: "12.｜X-Ray Inspection",
          subTitle:
            "X-Ray Inspection is used for more complex assemblies, such as those with BGA or QFN components, to detect hidden defects that visual inspection cannot find. It uncovers issues like solder voids, misalignments, or insufficient solder coverage, ensuring the board's electrical integrity.",
        },
        {
          class: "item-left",
          title1: "11.｜",
          title2: "Environmental and Reliability Testing",
          subTitle:
            "Environmental and Reliability Testing simulates extreme environmental conditions, such as thermal cycling, humidity exposure, vibration, and mechanical shock. This stage evaluates how well the product withstands real-world challenges, ensuring long-term durability and reliability.",
        },
        {
          class: "item-left",
          title: "10.｜Burn-In Testing",
          subTitle:
            "Burn-In Testing subjects the product to extended electrical stress, elevated temperatures, and operating cycles to detect early-life failures. By pushing the product to its limits, this test ensures that only mature, stable units are shipped to customers, improving product reliability in the long term.",
        },
        {
          class: "item-right",
          title: "13.｜Final Quality Control (FQC)",
          subTitle:
            "Final Quality Control is a comprehensive check performed on the finished product before packaging. This includes visual inspections, functionality tests, and confirmation of the product's compliance with customer requirements. It ensures that all features, labeling, and accessories are correct and that the product is free of defects.",
        },
        {
          title: "14.｜Outgoing Quality Control (OQC)",
          subTitle:
            "Outgoing Quality Control is the last inspection before shipment. This step ensures that each batch of finished goods meets customer specifications and contractual requirements. It verifies packaging, labeling, shipping documents, and product quality, ensuring everything is compliant before shipping.",
        },
      ],

      manufacturing1: [
        {
          class: "item-right",
          title: "Incoming Quality Control (IQC)",
          subTitle:
            "Checks all incoming materials and parts to ensure they meet quality standards before entering production.",
        },
        {
          class: "item-right",
          title: "Solder Paste Inspection (SPI)",
          subTitle:
            "Inspects the quality, volume, and placement of solder paste on PCBs right after printing.",
        },
        {
          class: "item-bottom",
          title: "First-Off Inspection",
          subTitle:
            "Inspects the first unit off the line to confirm assembly accuracy before full-scale production begins.",
        },
        {
          class: "item-left",
          title: "Pre-Reflow Inspection(AOI)",
          subTitle:
            "Automated Optical Inspection catches misplaced, missing, or incorrect components before soldering.",
        },
        {
          class: "item-left",
          title: "Reflow Profiling Validation",
          subTitle:
            "Validates the reflow oven's temperature profile to ensure proper solder joint formation.",
        },
        {
          class: "item-bottom",
          title: "Post-Reflow Inspection (AOI)",
          subTitle:
            "Another AOI check after soldering to catch issues like cold joints or solder bridges.",
        },

        {
          class: "item-right",
          title: "In-Circuit Testing (ICT)",
          subTitle:
            "Tests for electrical defects like shorts, opens, and incorrect components on the assembled board.",
        },
        {
          class: "item-right",
          title: "Functional Testing (FCT)",
          subTitle:
            "Applies power and simulates real-world conditions to verify the board functions as expected.",
        },
        {
          class: "item-bottom",
          title: "System-Level Testing (SLT)",
          subTitle:
            "Tests the complete product—hardware and firmware—to ensure everything works together seamlessly.",
        },
        {
          class: "item-left",
          title: "Burn-In Testing",
          subTitle:
            "Runs the product under stress and elevated temperatures to weed out early failures.",
        },
        {
          class: "item-left",
          title: "Environmental and Reliability Testing",
          subTitle:
            "Simulates harsh conditions like humidity, shock, and vibration to confirm long-term durability.",
        },

        {
          class: "item-bottom",
          title: "X-Ray Inspection",
          subTitle:
            "Uses X-rays to detect hidden defects in complex components like BGAs that aren't visible to the eye.",
        },
        {
          class: "item-right",
          title: "Final Quality Control (FQC)",
          subTitle:
            "Performs a full check on the final product—appearance, function, and accessories—before packaging.",
        },
        {
          title: "Outgoing Quality Control (OQC)",
          subTitle:
            "Final check before shipping to ensure packaging, labeling, and product quality meet customer requirements.",
        },
      ],

      considerations: [
        {
          title: "Design for Manufacturability (DFM) Review",
          subTitle:
            "Before production begins, the design is thoroughly reviewed to ensure it is manufacturable. This involves identifying potential issues with the design that could lead to inefficiencies or defects during the assembly process. The goal is to optimize the design for ease of production, cost-efficiency, and high quality.",
        },
        {
          title: "Incoming Material Inspection",
          subTitle:
            "When raw materials and components are received, they undergo an inspection process to verify that they meet the required quality standards. This step ensures that no defective or non-compliant materials enter the production line, minimizing the risk of quality issues later in the process.",
        },
        {
          title: "Pre-production Prototype Testing",
          subTitle:
            "Before mass production begins, prototypes are tested to verify the design and functionality. This testing checks for any design flaws or operational issues. Prototypes are also used to refine the production process and ensure all manufacturing procedures are set for optimal quality.",
        },
        {
          title: "Process Control and Monitoring",
          subTitle:
            "During the production phase, continuous monitoring and control of processes like soldering, assembly, and testing are crucial. Statistical Process Control (SPC) and other methods are used to track the performance of equipment and processes in real-time, ensuring that any deviations from quality standards are detected and corrected quickly.",
        },
        {
          title: "In-process Inspection",
          subTitle:
            "Throughout the production process, in-process inspections are conducted at key points to catch defects early. These checks might involve visual inspection, functional testing, or automated measurements. The aim is to catch any quality issues before the product moves to the next stage of production, reducing rework and scrap rates.",
        },
        {
          title: "Final Inspection and Functional Testing",
          subTitle:
            "Once the product is fully assembled, it undergoes a final inspection and functional testing. This is a crucial step to ensure that the end product meets all the specifications and functions properly. This step may involve stress testing, electrical performance checks, and ensuring that the product complies with safety regulations.",
        },
        {
          title: "Packaging and Shipping Inspection",
          subTitle:
            "Before products are packaged and shipped, they are inspected again to ensure they are in perfect condition. This includes verifying that the correct parts are included, ensuring proper labeling, and confirming that packaging protects the product during transportation. It is the final checkpoint before delivery to customers.",
        },
        {
          title: "Post-production Support and Warranty Monitoring",
          subTitle:
            "After products are shipped, Quality Management doesn't stop. Post-production support includes handling customer complaints, conducting failure analysis on returned products, and identifying any recurring quality issues. Warranty monitoring helps to track product performance in the field and provides valuable feedback for future production improvements.",
        },
      ],

      rigorous: [
        {
          title: "Incoming Quality Control (IQC)",
        },
        {
          title: "Solder Paste Inspection (SPI)",
        },
        {
          title: "First-Off Inspection",
        },
        {
          title: "Pre-Reflow Inspection (AOI)",
        },
        {
          title: "Reflow Profiling Validation",
        },
        {
          title: "Post-Reflow Inspection (AOI)",
        },
        {
          title: "In-Circuit Testing (ICT)",
        },
        {
          title: "Functional Testing (FCT)",
        },
        {
          title: "System-Level Testing (SLT)",
        },
        {
          title: "Burn-In Testing",
        },
        {
          title: "Environmental and Reliability Testing",
        },
        {
          title: "X-Ray Inspection",
        },
        {
          title: "Final Quality Control (FQC)",
        },
        {
          title: "Outgoing Quality Control (OQC)",
        },
      ],

      qualitys: [
        {
          alt: "",
          title: "Main Products",
          subTitle: "High-Speed 3D Solder Paste Inspection System",
        },
        {
          alt: "",
          title: "Main Products",
          subTitle: "JTR-1200D-N Reflow Oven",
        },
        {
          alt: "",
          title: "Main capabilities",
          subTitle: "Final Inspection",
        },
      ],

      Capabilities: [
        {
          title:
            "Prototype, Pre-Production, and Full-Scale Production Fabrication",
        },
        {
          title: "Advanced, High-Speed SMT Assembly",
        },
        {
          title: "Proficient Thru-Hole Assembly (Selective & Wave Soldering)",
        },
        {
          title: "Complex Mixed Technology Board Assembly",
        },
        {
          title: "Lead-Free (RoHS Compliant) and Leaded Solder Processes",
        },
        {
          title:
            "Ball Grid Array (BGA) Placement, Rework, and X-Ray Inspection",
        },
        {
          title: "Skilled Manual Soldering for Specialized Requirements",
        },
        {
          title: "Advanced Automated Board Cleaning Systems",
        },
        {
          title: "Comprehensive Electrical and Functional Testing Options",
        },
      ],

      activeTab: "Services",

      servicesTabContent: [
        {
          title: "Assembly & Integration",
          children: [
            {
              title: "Sub-Level Product & Module Assembly",
            },
            {
              title: "Precision Electro-Pneumatic Assembly",
            },
            {
              title:
                "Installation of PCBs, Power Supplies, Connectors & Hardware",
            },
            {
              title: "Application of Potting & Encapsulation Compounds",
            },
            {
              title: "Complex Electromechanical System Integration",
            },
            {
              title: "Enclosure Sourcing, Preparation & Custom Modification",
            },

            {
              title: "Custom Cable & Wire Harness Assembly and Integration",
            },
          ],
        },
        {
          title: "Testing & Quality Assurance",
          children: [
            {
              title: "Detailed Functional Testing to Specifications",
            },
            {
              title: "Environmental Stress Screening (ESS) (As Required)",
            },
            {
              title: "Complete Product & System-Level Testing",
            },
            {
              title: "Rigorous Final Quality Inspection & Verification",
            },
          ],
        },
        {
          title: "Supply Chain & Manufacturing Support",
          children: [
            {
              title: "Full Turnkey Manufacturing Solutions",
            },
            {
              title: "Coordination of Custom Enclosure Fabrication",
            },
            {
              title:
                "Flexible Build-to-Order (BTO) & Configure-to-Order (CTO) Models",
            },
            {
              title:
                "Strategic Component Sourcing (Cost-Effective & High-Quality)",
            },

            {
              title: "Component and Finished Goods Warehousing",
            },
            {
              title: "Development of Custom Assembly Cells & Workflows",
            },
          ],
        },
        {
          title: "Design, Configuration & Finishing",
          children: [
            {
              title: "Mechanical Design & Engineering Support",
            },
            {
              title: "Software/Firmware Installation & Configuration",
            },
            {
              title: "After-Market Support Services (Repair, Refurbishment)",
            },
            {
              title: "Product Configuration & SKU Management",
            },
            {
              title: "Custom Packaging, Labeling & Documentation",
            },
          ],
        },
      ],

      processTabContent: [
        {
          title: "Enclosure Preparation",
          subTitle:
            "Receive, inspect, clean, and prepare the enclosure, verifying dimensions, mounting points, and finish.",
        },
        {
          title: "Component Integration",
          subTitle:
            "Install key components like PCBs, power supplies, connectors, and other hardware, ensuring proper placement, fastening, and grounding.",
        },
        {
          title: "Wiring & Interconnection",
          subTitle:
            "Route, secure, and terminate all internal wiring and cable harnesses, ensuring correct connections, strain relief, and neatness.",
        },
        {
          title: "Sub-System Integration",
          subTitle:
            "Install and connect any pre-assembled modules or complex sub-systems (e.g., displays, communication modules, motor controls).",
        },
        {
          title: "Testing & Verification",
          subTitle:
            "Conduct specified functional, electrical safety, and system-level tests to confirm performance against requirements and standards.",
        },
        {
          title: "Final Assembly & Inspection",
          subTitle:
            "Install any remaining hardware (covers, fasteners, external fittings), perform thorough visual inspection, and verify overall build quality against specifications.",
        },
        {
          title: "Software Loading & Configuration",
          subTitle:
            "Install necessary firmware or software and configure the unit as required.",
        },
        {
          title: "Packaging & Logistics",
          subTitle:
            "Securely package the final product with all required documentation and labels for safe transport and identification.",
        },
      ],

      processTabActiveIndex: 0,

      partnerTabContent: [
        {
          title: "Benefit from Seamless Integration",
          subTitle:
            "Integrated PCBA & Box Build simplifies management, reduces risk, ensures single-point accountability.",
        },
        {
          title: "Ensure End-to-End Quality",
          subTitle:
            "Rigorous quality control from PCB assembly through final box build guarantees reliable, high-standard products.",
        },
        {
          title: "Streamline Your Supply Chain",
          subTitle:
            "Simplify logistics and shorten lead times; efficient end-to-end workflow management from sourcing to shipment.",
        },
        {
          title: "Access Deep Cross-Disciplinary Expertise",
          subTitle:
            "Benefit from integrated electronics, mechanical, wiring expertise for optimal design and manufacturability (DFM).",
        },
        {
          title: "Realize True Turnkey Efficiency",
          subTitle:
            "Complete turnkey service manages procurement to logistics, freeing your valuable internal resources.",
        },
        {
          title: "Gain Flexibility and Scalability",
          subTitle:
            "Adaptable manufacturing supports prototypes to full production, BTO/CTO models, and all volume requirements.",
        },
        {
          title: "Achieve Value Through Integration",
          subTitle:
            "Integrated processes and strategic sourcing deliver exceptional value without compromising premium quality or reliability.",
        },
      ],
      form: {
        firstName: "",
        lastName: "",
        email: "",
        company: "",
        message: "",
        file: null,
      },
      loadding: false,
      deg: 0,
      fileName: "",
      errors: {}, // 错误信息对象
      uploadedFiles: [], // 用于存储所有上传成功的文件信息
      allowFiles: [".zip", ".rar", ".xls", ".xlsx", ".pdf", ".csv"],
      currentFile: {
        status: false,
        success: true,
        progress: 0,
        info: "",
        data: "",
      },
      triangleDownSvg: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <g id="Cloud Computing Services  Google Cloud 5">
      <path id="Vector" d="M10.9414 3.60732L10.0014 2.66732L4.66807 8.00065L10.0014 13.334L10.9414 12.394L6.55474 8.00065"/>
      </g>
      </svg>
      `,
    };
  },
  created() {
    // 在页面创建后设置初始值
    this.$nextTick(() => {
      this.activeMainIndex = 0; // 页面加载后再设置为0
      this.activeSubIndex = [0, 0]; // 当前高亮子菜单
      const quoted = location.search.includes("quoteNow");
      if (quoted) {
        this.toSubmit();
        window.history.replaceState(null, "", window.location.pathname);
      }
    });
  },
  methods: {
    toSubmit() {
      this.activeMainIndex = 1;
      this.activeSubIndex = [1, 3];
      this.$nextTick(() => {
        this.scrollToSection(1, 3, true);
      });
    },
    handleMouseEnter(index) {
      this.processTabActiveIndex = index;
    },
    handleUpload(event) {
      const files = Array.from(event.target.files);

      // 模拟上传成功：你可以在这里换成真实上传逻辑
      files.forEach((file) => {
        // 上传成功后推入展示列表
        this.uploadedFiles.push(file);
      });

      // 清空 input，以便可以重复选择同一文件
      event.target.value = null;
    },
    removeFile(index) {
      this.uploadedFiles.splice(index, 1);
    },
    validateField(field) {
      switch (field) {
        case "firstName":
          break;
          if (!this.form.firstName) {
            this.$set(this.errors, "firstName", "First name is required");
          } else {
            this.$delete(this.errors, "firstName");
          }
          break;
        case "lastName":
          break;
          if (!this.form.lastName) {
            this.$set(this.errors, "lastName", "Last name is required");
          } else {
            this.$delete(this.errors, "lastName");
          }
          break;

        case "company":
          break;
          if (!this.form.company) {
            this.$set(this.errors, "company", "Company is required");
          } else {
            this.$delete(this.errors, "company");
          }
          break;

        case "message":
          if (!this.form.message) {
            this.$set(this.errors, "message", "Message is required");
          } else {
            this.$delete(this.errors, "message");
          }
          break;

        case "email":
          if (!this.form.email) {
            this.$set(this.errors, "email", "Email is required");
          } else if (!/^\S+@\S+\.\S+$/.test(this.form.email)) {
            this.$set(this.errors, "email", "Email format is invalid");
          } else {
            this.$delete(this.errors, "email");
          }
          break;
      }
    },
    triggerFileInput() {
      if (this.uploadedFiles.length === 3) return;
      this.$refs.fileInput.click();
    },
    handleFileChange(event) {
      const file = event.target.files[0];
      const ext = file.name.substr(file.name.lastIndexOf(".")).toLowerCase();
      this.currentFile.status = true;
      this.currentFile.info = file.name;
      this.currentFile.progress = 0;
      this.currentFile.success = true;
      this.currentFile.data = "";
      if (!this.allowFiles.includes(ext)) {
        this.currentFile.info = "Incorrect format";
        this.currentFile.progress = 100;
        this.currentFile.success = false;
        this.pushFile();
        return;
      }

      const formData = new FormData();
      formData.append("download", file);
      // this.form.file = file;
      // this.fileName = file ? file.name : "";
      this.loadding = true;

      // fetch("https://www.pcbcart.com/file/upload", {
      //   method: "POST",
      //   body: formData,
      // })
      //   .then((response) => response.json())
      //   .then((data) => {
      //     this.uploadedFiles.push(data);
      //     this.loadding = false;
      //     if (timer) {
      //       clearTimeout(timer);
      //     }
      //   })
      //   .catch((error) => {
      //     this.loadding = false;
      //     if (timer) {
      //       clearTimeout(timer);
      //     }
      //   });
      const that = this;
      $.ajax({
        url: "https://www.pcbcart.com/file/upload",
        type: "POST",
        data: formData,
        processData: false, // 不处理数据
        contentType: false,
        xhr: function () {
          var xhr = $.ajaxSettings.xhr();
          // const that = this;
          if (xhr.upload) {
            xhr.upload.addEventListener(
              "progress",
              function (evt) {
                const loaded = evt.loaded; //已经上传大小情况
                const tot = evt.total; //附件总大小
                const per = Math.floor((100 * loaded) / tot); //已经上传的百分比
                that.currentFile.progress = per;
              },
              false
            );
            return xhr;
          }
        },
      })
        .done(function (res) {
          if (res.status == 1) {
            that.currentFile.success = true;
            that.currentFile.data = res.data;
          } else {
            that.currentFile.success = false;
            that.currentFile.data = "";
          }
          that.pushFile();
        })
        .error(function (err) {
          ththats.currentFile.info = "Incorrect format";
          that.currentFile.success = false;
          that.currentFile.data = "";
          that.pushFile();
        });

      this.$refs.fileInput.value = "";
    },
    pushFile() {
      debugger;
      this.uploadedFiles.push(JSON.parse(JSON.stringify(this.currentFile)));
      this.$nextTick(() => {
        this.currentFile.status = false;
      });
    },
    handleSubmit() {
      this.errors = {}; // 清空上次的错误
      this.validateField("firstName");
      this.validateField("lastName");
      this.validateField("email");
      this.validateField("company");
      this.validateField("message");

      // 如果有任何错误就阻止提交
      if (Object.keys(this.errors).length > 0) return;

      const formData = new FormData();
      formData.append("firstName", this.form.firstName);
      formData.append("lastName", this.form.lastName);
      formData.append("email", this.form.email);
      formData.append("company", this.form.company);
      formData.append("message", this.form.message);

      if (this.uploadedFiles.length) {
        const data = this.uploadedFiles.map((item) => item.data);
        if (data[0]) {
          formData.append("attachmentFile1", data[0]);
        }
        if (data[1]) {
          formData.append("attachmentFile2", data[1]);
        }
        if (data[2]) {
          formData.append("attachmentFile3", data[2]);
        }
      }

      // 提交成功调用
      this.resetForm();
    },
    // 提交成功调用
    resetForm() {
      this.form = {
        firstName: "",
        lastName: "",
        email: "",
        company: "",
        message: "",
        file: null,
      };
      this.loadding = false;
      this.deg = 0;
      this.uploadedFiles = [];
    },
    changeTabName(name) {
      this.activeTab = name;

      this.$nextTick(() => {
        const parent = document.querySelector(".box-assembly");
        const child = document.querySelector(".box-assembly .aas-mg-col");

        parent.style.height = child.clientHeight + 100 + 100 + "px";
      });
    },
    // 防抖函数
    debounce(fn, delay) {
      let timer = null;
      return function () {
        if (timer) clearTimeout(timer);
        timer = setTimeout(() => {
          fn.apply(this, arguments);
        }, delay);
      };
    },
    selectMain(idx) {
      this.activeMainIndex = idx;
      this.activeSubIndex = [idx, 0];

      window.scrollTo({
        top: 0,
      });

      return;

      this.isScrolling = true; // 开始滚动
      this.$nextTick(() => {
        const subNavbarRef = this.$refs.subNavbar;
        if (subNavbarRef && subNavbarRef[0]) {
          const subNavbar = subNavbarRef[0];
          const subNavItems = subNavbar.getElementsByClassName("sub-nav-item");
          if (subNavItems && subNavItems[0]) {
            const firstSubNav = subNavItems[0];
            let offset =
              firstSubNav.offsetLeft -
              subNavbar.clientWidth / 2 +
              firstSubNav.clientWidth / 2;
            if (offset <= 50) offset = 0;
            subNavbar.scrollTo({
              left: offset,
              behavior: "smooth",
            });
          }
        }
        this.scrollToSection(idx, 0);
        // 设置滚动完成后的状态
        if (this.scrollTimer) clearTimeout(this.scrollTimer);
        this.scrollTimer = setTimeout(() => {
          this.isScrolling = false;
        }, 1000); // 1秒后重置滚动状态
      });
    },
    scrollToSection(mainIdx, subIdx, isInstant) {
      this.isFixed = true;
      this.isScrolling = true;
      this.activeSubIndex = [mainIdx, subIdx];
      const el = document.getElementById("section-" + mainIdx + "-" + subIdx);
      if (el) {
        window.scrollTo({
          top: el.offsetTop - 60,
          behavior: isInstant ? "instant" : "smooth",
        });
      }
      this.$nextTick(this.scrollActiveSubNavIntoView);
      // 设置滚动完成后的状态
      if (this.scrollTimer) clearTimeout(this.scrollTimer);
      this.scrollTimer = setTimeout(() => {
        this.isScrolling = false;
      }, 1000); // 1秒后重置滚动状态
    },
    handleScroll: function () {
      // 如果正在滚动中，不处理滚动事件
      if (this.isScrolling) return;

      // const scrollY = window.scrollY || window.pageYOffset;
      // if (scrollY >= 380) {
      //   // this.navbarWidth = "100%";
      //   this.isFixed = true;
      // } else {
      //   // this.navbarWidth = "1200px";
      //   this.isFixed = false;

      //   // this.activeMainIndex = -1;
      //   // this.activeSubIndex = [0, 0];
      // }

      // // if (window.innerWidth <= 1440) return;

      // 高亮当前section
      for (let i = 0; i < this.navList.length; i++) {
        for (let j = 0; j < this.navList[i].children.length; j++) {
          const el = document.getElementById("section-" + i + "-" + j);
          if (el && el.getBoundingClientRect().top < 120) {
            this.activeMainIndex = i;
            this.activeSubIndex = [i, j];
            this.$nextTick(this.scrollActiveSubNavIntoView);
          }
        }
      }
    },
    scrollActiveSubNavIntoView() {
      return;
      const subNavbarRef = this.$refs.subNavbar;
      const activeSubNav = this.$refs.activeSubNav;
      if (subNavbarRef && activeSubNav && activeSubNav[0]) {
        const subNavbar = subNavbarRef[0];
        const subNav = activeSubNav[0];
        // 如果当前高亮的是第一个子菜单项，直接滚动到最左侧
        if (this.activeSubIndex[1] === 0) {
          subNavbar.scrollTo({
            left: 0,
            behavior: "smooth",
          });
          return;
        }
        const subNavbarRect = subNavbar.getBoundingClientRect();
        const subNavRect = subNav.getBoundingClientRect();
        if (
          subNavRect.left < subNavbarRect.left ||
          subNavRect.right > subNavbarRect.right
        ) {
          let offset =
            subNav.offsetLeft -
            subNavbar.clientWidth / 2 +
            subNav.clientWidth / 2;
          subNavbar.scrollTo({
            left: offset,
            behavior: "smooth",
          });
        }
      }
    },
    handleLeftArrowClick() {
      const subNavbarRef = this.$refs.subNavbar;
      if (subNavbarRef && subNavbarRef[0]) {
        const subNavbar = subNavbarRef[0];
        const scrollAmount = 200; // 每次滚动的距离
        subNavbar.scrollTo({
          left: subNavbar.scrollLeft - scrollAmount,
          behavior: "smooth",
        });
      }
    },
    handleRightArrowClick() {
      const subNavbarRef = this.$refs.subNavbar;
      if (subNavbarRef && subNavbarRef[0]) {
        const subNavbar = subNavbarRef[0];
        const scrollAmount = 200; // 每次滚动的距离
        subNavbar.scrollTo({
          left: subNavbar.scrollLeft + scrollAmount,
          behavior: "smooth",
        });
      }
    },
    updateScreenWidth() {
      this.isWideScreen = window.innerWidth > 1440;
    },
  },
  mounted() {
    window.history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
    // 使用防抖处理滚动事件
    // this.handleScroll = this.debounce(this.handleScroll, 100);
    window.addEventListener("scroll", this.handleScroll);
    window.addEventListener("resize", this.updateScreenWidth);
  },
  destroyed() {
    window.removeEventListener("scroll", this.handleScroll);
    window.removeEventListener("resize", this.updateScreenWidth);
  },
};
const Ctor = Vue.extend(Main);
const vm = new Ctor().$mount("#app");
