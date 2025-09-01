postData = null;
UserStatus = {};
var isReorder = postData !== null;
var initReorder = false;
var defaultType = isReorder ? getReorderType() : 2;
var quote_id =
  window.location.href.indexOf("id") > -1
    ? window.location.href.split("id/")[1]
    : null;

var BaseConfig = {
  productUrl: "/product/",
  validateOptions: ["PCB_PART_NUMBER", "PCB_QUANTITY", "PCB_BOARD_SIZE_W"],
  otherOptions: {
    20000003: [
      "PCB_TYPE",
      "PCB_MATERIAL_LAYERS",
      "PCB_THICKNESS",
      "PCB_COPPER_WEIGHT",
      "PCB_OUTER_LAYER",
      "PCB_INNER_LAYER",
      "PCB_SOLDERMASK_COLOR",
    ],
    20000004: [
      "PCB_TYPE",
      "PCB_MATERIAL_LAYERS",
      "PCB_MAT_DETAIL",
      "PCB_THICKNESS",
      "PCB_COPPER_WEIGHT",
      "PCB_OUTER_LAYER",
      "PCB_INNER_LAYER",
      "PCB_SOLDERMASK_COLOR",
    ],
    20000005: [
      "PCB_TYPE",
      "PCB_MATERIAL_LAYERS",
      "PCB_THICKNESS",
      "PCB_SURFACE_FINISH",
      "PCB_COPPER_WEIGHT",
      "PCB_OUTER_LAYER",
      "PCB_INNER_LAYER",
      "PCB_SOLDERMASK_COLOR",
    ],
    20000006: [
      "PCB_TYPE",
      "PCB_MATERIAL_LAYERS",
      "PCB_MATERIAL_DETAILS",
      "PCB_THICKNESS",
      "PCB_SURFACE_FINISH",
      "PCB_COPPER_WEIGHT",
      "PCB_OUTER_LAYER",
      "PCB_INNER_LAYER",
      "PCB_SOLDERMASK_COLOR",
    ],
    20000020: [
      "PCB_TYPE",
      "PCB_MATERIAL_LAYERS",
      "PCB_THICKNESS",
      "PCB_COPPER_WEIGHT",
      "PCB_OUTER_LAYER",
      "PCB_INNER_LAYER",
      "PCB_SOLDERMASK_COLOR",
    ],
  },
  defaultHideOptions: [
    "PCB_PANEL",
    "PCB_PANEL_ROUTING",
    "PCB_PANEL_X_OUT",
    "PCB_LEAD_TIME",
    "PCB_GOLD_FINGERS_CHAMBER",
  ],
  unableOptions: [
    "PCB_PART_NUMBER",
    "PCB_REORDER",
    "PCB_REORDER_DETAIL",
    "PCB_QUANTITY",
    "PCB_CUSTOM_LEAD_TIME",
    "PCB_SPECS_FILE",
    "PCB_NOTE",
  ],
  requoteDisabledOptions: [
    "PCB_MATERIAL_LAYERS",
    "PCB_TYPE",
    "PCB_BOARD_TYPE",
    "PCB_BOARD_SIZE",
    "PCB_SOLDERMASK",
    "PCB_MIN_TRACING_SPACING",
    "PCB_SMALLEST_HOLES",
    "PCB_PEELABLE",
    "PCB_IMPEDANCE",
    "PCB_GOLDFINGERS_OPTION",
  ],
};
const pcbTypeOptions = [
  "Regular pigid PCB",
  "Flexible PCB",
  "Flex-rigid PCB",
  "Aluminum",
  "Rogers",
  "Other",
];

const layerOptionsRegular_Pigid_PCB = [
  { option: "2 layer", option_id: 2 },
  { option: "1 layer", option_id: 1 },
  { option: "4 layer", option_id: 4 },
  { option: "6 layer", option_id: 6 },
  { option: "8 layer", option_id: 8 },
  { option: "10 layer", option_id: 10 },
  { option: "12 layer", option_id: 12 },
  { option: "14 layer", option_id: 14 },
  { option: "16 layer", option_id: 16 },
  { option: "18 layer", option_id: 18 },
  { option: "20 layer", option_id: 20 },
  { option: "Other", option_id: "Other" },
];

const layerOptions = [
  { option: "2 layers", option_id: 2 },
  { option: "1 layers", option_id: 1 },
  { option: "4 layers", option_id: 4 },
  { option: "6 layers", option_id: 6 },
  { option: "8 layers", option_id: 8 },
  { option: "Other", option_id: "Other" },
];
var currency = {
  sign: "$",
  conversion_rate: 1,
};
var sizeMin = UserStatus.unit == "mm" ? 3 : 0.08,
  sizeMax = UserStatus.unit == "mm" ? 1200 : 47.24;

var RegObject = {
  email: /^[A-Za-z\d]+([-_.][A-Za-z\d]+)*@([A-Za-z\d]+[-.])+[A-Za-z\d]{2,9}$/,
  intNumber: /^[0-9]*[1-9][0-9]*$/,
  number: /^[+]{0,1}(\d+)$|^[+]{0,1}(\d+\.\d+)$/,
  size: /^\d+(\.\d+)?$/,
  require: /^[.\n]+$/,
};

var Main = {
  delimiters: ["$[", "]$"],
  data() {
    return {
      project_name: "",
      have_sch: true,
      pcb_type: "Regular pigid PCB",
      pcbTypeOptions,
      isPcbTypeOther: false,
      pcblayout: {
        title: "Schematic/Netlist File",
        name: "file_pcb_layout",
        value: "",
        text: "",
        status: 0,
        process: 0,
        require: true,
        fileName: "",
      },

      netlist_type: "PADSPCB",

      bomFile: {
        title: "BOM File",
        name: "file_bom",
        value: "",
        text: "",
        status: 0,
        process: 0,
        require: true,
        fileName: "",
      },

      supplementaryFile: {
        title: "Other Files",
        name: "file_supplementary",
        value: "",
        text: "",
        status: 0,
        process: 0,
        require: false,
        fileName: "",
      },

      dimension_w: "",
      dimension_h: "",
      quantity: "",
      need_pcba_service: true,
      eda_software: "",
      description: "",

      fetching: true,
      quote_id: quote_id,
      reorder: isReorder,
      type: defaultType,

      layer: 2,
      isLayerOther: false,
      layerOptions,

      currentId: defaultType,
      partNumber: "",
      deliveryMethod: "Single board without technical rail",
      width: "",
      length: "",
      ct: "No",
      ic: "No",
      as: "Single side",
      otherFiles: [
        {
          title: "BOM File",
          name: "bom_file",
          value: "",
          text: "",
          status: 0,
          process: 0,
          require: true,
        },
        {
          title: "PCB File",
          name: "bom_file1",
          value: "",
          text: "",
          status: 0,
          process: 0,
          require: false,
        },
      ],
      note: "",
      email: UserStatus.email || "",
      pcbOptions: [],
      pageLoading: false,
      submiting: false,
      size: {
        sign: UserStatus.unit,
        min: sizeMin,
        max: sizeMax,
      },
      currency: {
        sign: currency.sign,
      },
      pcbRate: "",
      userName: UserStatus.username || "",
      phone: UserStatus.phone || "",
      company: UserStatus.company || "",

      country: UserStatus.country || "",
      countryList: [],
      country_state: UserStatus.state || "",
      country_stateList: "",
      ctAdd: 0,
      quoteBarFixed: false,
    };
  },
  created() {
    console.log("starting app");
    // this.fetchProduct(this.type, true)
    this.getCountry();
  },
  mounted() {
    this.$nextTick(() => {
      window.addEventListener("scroll", this.handleScroll);
    });
  },
  destroyed() {
    window.removeEventListener("scroll", this.handleScroll);
  },
  methods: {
    handlePcbType(option) {
      if (option !== "Other") {
        this.pcb_type = option;
        this.isPcbTypeOther = false;
        // option === "Regular pigid PCB"
        //   ? (this.layerOptions = layerOptionsRegular_Pigid_PCB)
        //   : (this.layerOptions = layerOptions);
      } else {
        this.pcb_type = "";
        this.isPcbTypeOther = true;
      }
      this.layer = 2;
      this.isLayerOther = false;
    },
    handlePcbTypeClass(option) {
      return option === "Other"
        ? this.isPcbTypeOther
          ? "active"
          : ""
        : this.pcb_type === option
        ? "active"
        : "";
    },
    handleLayer(option) {
      if (option.option !== "Other") {
        this.layer = option.option_id;
        this.isLayerOther = false;
      } else {
        this.layer = "";
        this.isLayerOther = true;
      }
    },
    handleLayerClass(option) {
      return option === "Other"
        ? this.isLayerOther
          ? "active"
          : ""
        : this.layer === option
        ? "active"
        : "";
    },
    handleScroll() {
      var scrollTop =
        window.pageYOffset ||
        document.documentElement.scrollTop ||
        document.body.scrollTop;
      var offsetTop = document.querySelector("#small-screen-box").offsetTop;
      var offsetHeight =
        document.querySelector("#small-screen-box").offsetHeight;
      var offsetShopHeight = document.querySelector(".shop").offsetHeight;
      if (scrollTop > offsetTop) {
        this.quoteBarFixed = true;
        if (
          offsetTop * 1 + offsetHeight * 1 - offsetShopHeight - scrollTop <
          0
        ) {
          var top =
            offsetTop * 1 + offsetHeight * 1 - offsetShopHeight - scrollTop;
          $(".shop").css("top", top + "px");
        } else {
          $(".shop").css("top", "0");
        }
      } else {
        this.quoteBarFixed = false;
      }
    },
    validate(e, value, ruleName) {
      var $el = $(e.target);
      var result = true;
      var key = $el.data("name");
      if (key == "PCB_MATERIAL_LAYERS") {
        ruleName = "intNumber";
      }

      if (
        key == "PCB_THICKNESS" ||
        key == "PCB_COPPER_WEIGHT" ||
        key == "PCB_OUTER_LAYER" ||
        key == "PCB_INNER_LAYER" ||
        key == "quantity"
      ) {
        ruleName = "number";
      }

      if (!ruleName) {
        if (!value || !value.trim().length) result = false;
      } else {
        if (!RegObject[ruleName].test(value)) {
          result = false;
        }
      }

      if (ruleName == "size" && this.currentId < 2000000) {
        if (value < sizeMin || value > sizeMax) {
          result = false;
        }
      }

      if (result) {
        $el.removeClass("error-option");
      } else {
        $el.addClass("error-option");
      }
    },
    fetchProduct(id, isInit) {
      var that = this;
      this.fetching = true;
      // pcb rate
      $.get(
        BaseConfig.productUrl + id,
        function (res) {
          res.hidden &&
            $.each(res.hidden, function (index, val) {
              if (val.optclass == "PCB_RATE")
                return (that.pcbRate = val.options[0].option);
            });
          if (isInit) {
            that.pcbOptions = processInitResponse(res, id, isInit);
          } else {
            var c = {};
            c["PCB_TYPE"] = that.pcbOptions["PCB_TYPE"];
            that.pcbOptions = Object.assign(
              c,
              processInitResponse(res, id, isInit)
            );
          }
          if (isReorder && !initReorder) reorderModule(that);
          setTimeout(function () {
            that.fetching = false;

            that.$nextTick(function () {
              if (id > 2000000) {
                relationEvent(that);
                toggleOptions("type");
              } else {
                standardRelationship(that);
                toggleOptions("layer");
              }
            });
          }, 1000);
        },
        "JSONP"
      );
    },
    getCountry() {
      for (var key in countries) {
        let { country, country_code, data } = countries[key];
        this.countryList.push({ country, country_code, data });
      }
      this.countryList.map((item, i) => {
        if (item.country_code == this.country && item.data.length != 0) {
          this.country_stateList = item.data;
          if (!this.country_state) {
            this.ctAdd++;
          }
        }
      });
    },

    optionSelect(key, j) {
      var op = this.pcbOptions[key];
      var { option, option_id, disabled } = op.options[j];

      if (disabled) return;

      op.defaultValue = option_id;
      op.defaultText = option;

      if (op.isFetch) {
        var id;
        if (this.pcbOptions["PCB_TYPE"].defaultText == "FR4") {
          if (option == "FR4") {
            id = 2;
          } else {
            id = option_id * 1;
          }
        } else {
          id = 20000000 + option_id * 1;
        }
        if (this.currentId == id) return;
        this.currentId = id;
        this.fetchProduct(id, false);
      } else {
        if (this.currentId > 2000000) {
          relationEvent(this);
        } else {
          standardRelationship(this);
        }
      }
    },
    otherSelect(e, key) {
      var op = this.pcbOptions[key];
      var name = op.name;
      var that = this;
      if (op.disabled) return;
      op.defaultValue = "";
      op.defaultText = "Other";

      if (op.name === "PCB_TYPE") {
        this.type = 20000020;
        this.fetchProduct(20000020, false);
        this.currentId = 20000020;
      } else {
        op.defaultValue = "";
        op.defaultText = "Other";
      }

      this.$nextTick(function () {
        $(e.target).parents(".option-box").find('[type="text"]').focus();
      });
    },
    countryCg() {
      this.ctAdd = 0;
      this.country_state = "";
      this.country_stateList = "";
      $(".country_load").removeClass("error-option");
      this.countryList.map((item, i) => {
        if (item.country_code == this.country && item.data.length != 0) {
          this.country_stateList = item.data;
          this.ctAdd++;
        }
      });
    },

    // 两位整数
    handleWInput() {
      const val = this.dimension_w;
      // 允许空 或 最多两位小数的数字
      if (val === "" || /^\d+(\.\d{0,2})?$/.test(val)) {
        // 合法，保留原值
      } else {
        // 非法，移除最后一个字符
        this.dimension_w = val.slice(0, -1);
      }
    },

    handleHInput() {
      const val = this.dimension_h;
      // 允许空 或 最多两位小数的数字
      if (val === "" || /^\d+(\.\d{0,2})?$/.test(val)) {
        // 合法，保留原值
      } else {
        // 非法，移除最后一个字符
        this.dimension_h = val.slice(0, -1);
      }
    },

    handleQuantityInput() {
      this.quantity = this.quantity
        .replace(/[^\d]/g, "") // 去除非数字
        .replace(/^0+/, ""); // 去除前导0
    },

    country_stateCg() {
      this.ctAdd = 0;
      $(".country_state_load").removeClass("error-option");
    },
    addQuantityIpt() {
      if (this.quantity.length == 6) return;
      var new_quantity = { value: "" };
      this.quantity.push(new_quantity);
    },
    removeQuantityIpt(i) {
      this.quantity.splice(i, 1);
    },
    addOtherFile() {
      if (this.otherFiles.length == 4) return;
      let new_otherFile = {
        title: "Other File",
        status: 0,
        name: "bom_file" + this.otherFiles.length,
        value: "",
        process: 0,
        require: false,
      };
      this.otherFiles.push(new_otherFile);
    },
    removeOtherFile(e, name) {
      var $par = $(e.target).parents(".quote-upload-file");
      $par.find('[type="file"]').val("");
      let files = this.pcblayout;
      if (name === "pcblayout") {
        files = this.pcblayout;
      } else if (name === "bomFile") {
        files = this.bomFile;
      } else if (name === "supplementaryFile") {
        files = this.supplementaryFile;
      }

      files.status = 0;
      files.process = 0;
      files.value = "";
      files.text = "";
    },
    uploadFile(e, name) {
      var el = e.target;
      if (!check_file($(el)[0], 20 * 1024 * 1024)) return;
      let files = this.pcblayout;

      if (name === "pcblayout") {
        files = this.pcblayout;
      } else if (name === "bomFile") {
        files = this.bomFile;
      } else if (name === "supplementaryFile") {
        files = this.supplementaryFile;
      }

      var _url = "/file/upload";
      if (!el.value) return;
      $(el).wrap("<form></form>");
      var form = $(el).parent("form");
      var formdata = new FormData(form[0]);
      const file = el.files[0];
      files.fileName = file.name;
      $(el).unwrap();
      $.ajax({
        url: _url,
        type: "POST",
        data: formdata,
        processData: false, // 不处理数据
        contentType: false,
        xhr: function () {
          var xhr = $.ajaxSettings.xhr();
          if (xhr.upload) {
            xhr.upload.addEventListener(
              "progress",
              function (evt) {
                files.status = 1;
                var loaded = evt.loaded; //已经上传大小情况
                var tot = evt.total; //附件总大小
                var per = Math.floor((100 * loaded) / tot); //已经上传的百分比
                files.process = per;
                // files.text = `(${files.process}%)uploading file...`;
              },
              false
            );
            return xhr;
          }
        },
      })
        .done(function (res) {
          if (res.status == 1) {
            $(el).siblings('input[type="text"]').removeClass("error-option");
            files.status = 1;
            files.value = res.data;
            files.text = res.info;
          } else {
            files.status = 0;
            files.value = "";
            files.text = res.info;
            files.title = res.info;
          }
        })
        .error(function (err) {
          files.status = 2;
          files.value = "";
          files.text = "服务器出错, 请稍后再试";
        });
    },
    validateApp() {
      return this.validateAppForm();
    },
    validateAppForm() {
      var $ipts = $('#appForm input[class*="required"]'),
        _errorIps = [];
      $ipts.each(function (index, el) {
        singleValidate($(el));
        if (
          $(el).parent().hasClass("error-option") ||
          $(el).hasClass("error-option")
        )
          _errorIps.push($(el));
      });

      if (!this.country) {
        $(".country_load").addClass("error-option");
        _errorIps.push($(".country_load"));
      }
      if (this.ctAdd) {
        $(".country_state_load").addClass("error-option");
        if (!this.country_state) _errorIps.push($(".country_state_load"));
      }

      if (_errorIps.length > 0) {
        $("html,body").animate({ scrollTop: _errorIps[0].offset().top - 40 });
        return false;
      }
      return true;
    },
    submit() {
      if (!this.validateApp()) return false;
      if (this.submiting) return;
      this.submiting = true;
      var that = this;
      if (!WINDOW_USER_INFO) {
        $.get(
          "/user/apiCheckUsername",
          { username: this.email },
          function (res) {
            if (UserStatus.islogin) {
              that.submitForm();
            } else {
              if (res.status) {
                that.submitForm();
              } else {
                $("#login-btn-top").trigger(
                  "click",
                  $('input[name="email"]').val()
                );
                that.submiting = false;
              }
            }
          }
        );
      } else {
        that.submitForm();
      }
    },
    submitForm() {
      var data = processFormdata("#appForm");
      var that = this;
      console.log(data);
      $.ajax({
        url: "/assembly/quote",
        type: "POST",
        xhrFields: {
          withCredentials: true,
        },
        crossDomain: true,
        data: data,
      })
        .done(function (res) {
          if (res.status) {
            $(".modal-mask").data("quote_id", res.data.quote_id);
            window.location.href =
              "/assembly-quote-success.html?quote_id=" +
              $(".modal-mask").data("quote_id");
          }
        })
        .fail(function (err) {
          that.submiting = false;
          if (confirm("The server is not responding, please try again later")) {
            window.location.reload();
          }
          console.log("submitForm error:", err);
        });
    },
    changeOptionStatus: function (target, option) {
      let tag = this.pcbOptions[target];
      if (!tag) return;
      let defaultValue = tag.defaultValue;
      let newValue = null;
      let newText = null;
      let optionValue;
      if (option.valueINCH) {
        optionValue =
          UserStatus && UserStatus.unit == "inch"
            ? option.valueINCH
            : option.valueMM;
      } else {
        optionValue = option.value;
      }

      if (!optionValue) optionValue = [];
      if (typeof optionValue === "string") optionValue = [optionValue];

      if (option.status == "element_hidden") {
        tag.hidden = true;
        tag.defaultValue = "";
        return;
      }
      if (option.status == "element_show") {
        tag.hidden = false;
        if (!tag.defaultValue) {
          console.log("ee");
          tag.defaultValue = 1;
        }
        return;
      }

      tag.options.forEach((op, index) => {
        if (option.status == "hidden") {
          if (optionValue.indexOf(index) > -1) {
            op.hidden = true;
          } else {
            op.hidden = false;
          }
        } else if (option.stsatus == "hidden_only") {
          if (optionValue.indexOf(index) > -1) op.hidden = true;
        } else if (option.stsatus == "disabled_only") {
          if (optionValue.indexOf(index) > -1) op.disabled = true;
        } else {
          if (optionValue.indexOf(index) > -1) {
            op.disabled = true;
          } else {
            op.disabled = false;
          }
        }

        if (!op.disabled && !op.hidden && !newValue) {
          newValue = op.option_id;
          newText = op.option;
        }
      });

      tag.options.forEach((op) => {
        if (
          op.option_id == defaultValue &&
          (op.hidden || op.disabled) &&
          newValue
        ) {
          tag.defaultValue = newValue;
          tag.defaultText = newText;
        }
      });
    },
    getOptionText: function (target, option) {
      let tag = this.pcbOptions[target];
      let result = false;
      let optionValue =
        UserStatus && UserStatus.unit == "inch"
          ? option.valueINCH
          : option.valueMM;

      tag.options.forEach((op) => {
        if (option.status == "eq") {
          if (
            tag.default == op.option_id &&
            optionValue.indexOf(op.option) > -1
          ) {
            result = true;
          }
        } else if (option.status == "lt") {
          if (tag.default == op.option_id && optionValue * 1 >= op.option * 1) {
            result = true;
          }
        } else {
          if (tag.default == op.option_id && optionValue * 1 <= op.option * 1) {
            result = true;
          }
        }
      });

      return result;
    },
    toogleView() {
      toggleOptions();
    },
  },
  watch: {
    have_sch: {
      handler(val) {
        this.pcblayout.require = val;
        this.bomFile.require = val;
        if (!val) {
          $($(".quote-upload-file")[0]).removeClass("error-option");
          $($(".quote-upload-file")[1]).removeClass("error-option");
        }
      },
      deep: true,
    },
    PCB_TYPE: {
      handler(val) {
        console.log(val);
      },
      deep: true,
    },
  },
};

var Ctor = Vue.extend(Main);
console.log(Ctor);
var vm = new Ctor().$mount("#appForm");

function processFormdata(form) {
  var $form = $(form);
  // $form.find('input[data-name]').each(function(index, el) {
  //     var textVal = $(el).parents('.option').find('input[name*="text"]').val()
  //     var val = $(el).parents('.option').find('input[name*="value"]').val()
  //     $(el).parents('.option').find('input[name*="text"]').val(textVal + ' ' + val)
  // })
  return $form.serialize();
}

function relationEvent(context) {
  if (context.pcbOptions["PCB_BOARD_TYPE"].defaultValue == 1) {
    context.pcbOptions["PCB_BOARD_SIZE_W"].text = "Board Size";
  } else {
    context.pcbOptions["PCB_BOARD_SIZE_W"].text = "Panel Size";
  }
  if (context.pcbOptions.hasOwnProperty("PCB_STIFFENER")) {
    if (context.pcbOptions["PCB_STIFFENER"].defaultValue == 1) {
      context.pcbOptions["PCB_PI_FR4"].hidden = true;
      context.pcbOptions["PCB_STIFFENER_THICKNESS"].hidden = true;
    } else {
      context.pcbOptions["PCB_PI_FR4"].hidden = false;
      context.pcbOptions["PCB_STIFFENER_THICKNESS"].hidden = false;
    }
  }

  if (
    context.pcbOptions["PCB_MATERIAL_LAYERS"].defaultValue > 2 ||
    context.pcbOptions["PCB_MATERIAL_LAYERS"].defaultText === "Other"
  ) {
    context.pcbOptions["PCB_COPPER_WEIGHT"].hidden = true;
    if (context.pcbOptions.hasOwnProperty("PCB_INNER_LAYER"))
      context.pcbOptions["PCB_INNER_LAYER"].hidden = false;
    if (context.pcbOptions.hasOwnProperty("PCB_OUTER_LAYER"))
      context.pcbOptions["PCB_OUTER_LAYER"].hidden = false;
  } else {
    context.pcbOptions["PCB_COPPER_WEIGHT"].hidden = false;
    if (context.pcbOptions.hasOwnProperty("PCB_INNER_LAYER"))
      context.pcbOptions["PCB_INNER_LAYER"].hidden = true;
    if (context.pcbOptions.hasOwnProperty("PCB_OUTER_LAYER"))
      context.pcbOptions["PCB_OUTER_LAYER"].hidden = true;
  }
}

function toggleOptions(isInit) {
  var length = 14;
  var $box = $(".pcb-component");
  var $target = $(".ipt.option").eq(length);
  var $a = $(".moreoption-btn");
  var h = $target.offset().top - $box.offset().top + 82;
  if (isInit == "layer") {
    $a.removeClass("more");
    $box.height(h);
    return;
  }
  if (isInit == "type") {
    $box.removeAttr("style");
    return;
  }
  if ($box.attr("style")) {
    $a.addClass("more");
    $box.removeAttr("style");
  } else {
    if ($a.hasClass("more")) {
      $("html,body").animate({
        scrollTop: $(".assembly-box").eq(0).offset().top,
      });
      $a.removeClass("more");
    }
    $box.height(h);
  }
}

function processInitResponse(res, id, isInit) {
  var options = [],
    result = {},
    op = {};
  for (var key in res) {
    if (
      key != "hidden" &&
      Object.prototype.toString.call(res[key]) == "[object Array]"
    ) {
      options = options.concat(res[key]);
    }
  }

  isInit && prefixOptions(options);
  options.forEach((option) => {
    op = {
      isColor: option.isColorOption,
      hidden: false,
      text: option.opttext,
      title: option.notice,
      name: option.optclass,
      type: option.opttype,
      disabled: false,
    };
    if (op.name == "PCB_PI_FR4" || op.name == "PCB_STIFFENER_THICKNESS") {
      op.hiddenLabel = true;
    }

    if (
      op.name == "PCB_THICKNESS" ||
      op.name == "PCB_COPPER_WEIGHT" ||
      op.name == "PCB_OUTER_LAYER" ||
      op.name == "PCB_INNER_LAYER"
    ) {
      op.sign = option.options[0].option.split(" ")[1] || "";
      op.validateType = "number";
    }
    if (
      op.type == "SelectBox" ||
      op.type == "Radio button" ||
      op.type == "Checkbox"
    ) {
      op.options = option.options.map(function (index, elem) {
        return {
          option: index.option,
          option_id: index.option_id,
          disabled: false,
          hidden: false,
        };
      });
      if (op.text == "Layers") {
        op.validateType = "number";
        op.options = _.sortBy(op.options, function (op) {
          return op.option_id * 1;
        });
      }
      op.defaultValue = option.options[0].option_id;
      op.defaultText = option.options[0].option;
      if (
        id > 2000000 &&
        BaseConfig.otherOptions[id.toString()].indexOf(op.name) > -1
      ) {
        op.isOther = true;
      }
      if (op.name == "PCB_TYPE") {
        op.isFetch = true;
        op.isOther = true;
      }
      if (id < 2000000 && op.name == "PCB_MATERIAL_LAYERS") {
        op.isFetch = true;
      }
    }
    if (op.type == "Text") {
      op.defaultValue = "";
      if (op.name === "PCB_BOARD_SIZE_H") {
        op.hidden = true;
      }
      if (op.name === "PCB_BOARD_SIZE_W") {
        op.text = "Board Size";
      }
      if (BaseConfig.validateOptions.indexOf(op.name) > -1) {
        op.validate = true;
      }
    }

    if (
      BaseConfig.unableOptions.indexOf(op.name) > -1 ||
      BaseConfig.defaultHideOptions.indexOf(op.name) > -1
    ) {
      op.hidden = true;
    }
    result[option.optclass] = op;
  });

  return result;
}

function prefixOptions(result) {
  var _pcbType = {
    isColorOption: false,
    isHidden: false,
    notice: "Choose pcb type",
    optclass: "PCB_TYPE",
    opttext: "PCB Type",
    opttype: "SelectBox",
    options: [
      {
        option_id: 1,
        option: "FR4",
      },
      {
        option_id: 3,
        option: "Flexible PCB",
      },
      {
        option_id: 4,
        option: "Flex-rigid PCB",
      },
      {
        option_id: 5,
        option: "Aluminum",
      },
      {
        option_id: 6,
        option: "Rogers",
      },
    ],
  };

  result.unshift(_pcbType);
}

function singleValidate(el) {
  var _mailReg =
      /^[A-Za-z\d]+([-_.][A-Za-z\d]+)*@([A-Za-z\d]+[-.])+[A-Za-z\d]{2,9}$/,
    _intNumberReg = /^[0-9]*[1-9][0-9]*$/,
    _numberReg = /^[+]{0,1}(\d+)$|^[+]{0,1}(\d+\.\d+)$/;

  var $el = el;
  var _type = $el.attr("class");
  if ($el.val().trim().length == 0) {
    if ($el.is('[type="hidden"]')) {
      $el.parent().addClass("error-option");
    } else {
      $el.addClass("error-option");
    }
    return;
  } else {
    $el.removeClass("error-option");
  }

  if (_type.indexOf("int") > -1) {
    if (!_intNumberReg.test($el.val())) {
      $el.addClass("error-option");
    } else {
      $el.removeClass("error-option");
    }
    return;
  }

  if (_type.indexOf("number") > -1) {
    if (!_numberReg.test($el.val())) {
      $el.addClass("error-option");
    } else {
      $el.removeClass("error-option");
    }
    if (
      $el.attr("name") &&
      $el.attr("name").indexOf("BOARD_SIZE") > -1 &&
      $('[name="product_options[PCB_TYPE][value]"]').val() == 1
    ) {
      if (
        $el.val() < sizeMin ||
        $el.val() > sizeMax ||
        !_numberReg.test($el.val())
      ) {
        $el.addClass("error-option");
      } else {
        $el.removeClass("error-option");
      }
    }

    return;
  }

  if (_type.indexOf("email") > -1) {
    if (!_mailReg.test($el.val())) {
      $el.addClass("error-option");
    } else {
      $el.removeClass("error-option");
    }
    return;
  }
}

optionTips();

function optionTips() {
  var _timer;
  $("body").on("mouseenter", "span[data-title]", function (event) {
    event.preventDefault();
    var _text = $(this).data("title"),
      $p = $(this).parents(".option"),
      _html = '<div class="option-tips">' + _text + "</div>";
    $p.append(_html);
  });

  $("body").on("mouseleave", "span[data-title]", function (event) {
    event.preventDefault();
    var $p = $(this).parents(".option");
    _timer = setTimeout(function () {
      $p.find(".option-tips").fadeOut(200, function () {
        $(this).remove();
      });
    }, 0);
  });

  $("body").on("mousemove", ".option-tips", function (event) {
    event.preventDefault();
    var $p = $(this).parents(".option");
    clearTimeout(_timer);
  });

  $("body").on("mouseleave", ".option-tips", function (event) {
    event.preventDefault();
    var $p = $(this).parents(".option");
    _timer = setTimeout(function () {
      $p.find(".option-tips").fadeOut(200, function () {
        $(this).remove();
      });
    }, 0);
  });
}

var checkModalLoginTimer;
checkModalLogin();
function checkModalLogin() {
  if (UserStatus.islogin) return;
  checkModalLoginTimer = setInterval(function () {
    if (WINDOW_USER_INFO) {
      clearInterval(checkModalLoginTimer);
      UserStatus = {
        islogin: true,
        unit: WINDOW_USER_INFO.dimension,
      };
      $("#login-box .close-reveal-modal").trigger("click");
      var _email = $.cookie("pcbcart_uid") || "";
      if (!$('input[name="email"]').val().trim().length)
        $('input[name="email"]').val(_email);
      setTimeout(function () {
        $(".submit-quote").trigger("click");
      }, 1000);
    }
  }, 500);
}

function getReorderType() {
  if (postData.product_options["PCB_TYPE"].text.indexOf("Other") > -1) {
    postData.product_options["PCB_TYPE"].text = "Other";
  }
  if (postData.product_options["PCB_TYPE"].text == "Other") {
    return 20000020;
  } else if (postData.product_options["PCB_TYPE"].text == "FR4") {
    return postData.product_options["PCB_MATERIAL_LAYERS"].value * 1;
  } else {
    return postData.product_options["PCB_TYPE"].value * 1 + 20000000;
  }
}

function reorderModule(context) {
  if (postData.unit != UserStatus.unit) reorderUnitNotSame();
  initReorder = true;
  $.each(postData.product_options, function (reorderKey, reorderOption) {
    if (
      reorderOption.hasOwnProperty("text") &&
      reorderOption.text.indexOf("Other") > -1
    ) {
      reorderOption.text = "Other";
    }
    $.each(context.pcbOptions, function (key, option) {
      if (key == reorderKey) {
        option.defaultValue = reorderOption.value;
        if (option.hasOwnProperty("text"))
          option.defaultText = reorderOption.text;
        if (BaseConfig.requoteDisabledOptions.includes(key)) {
          option.disabled = true;
          option.options.forEach((op) => {
            if (op.option_id != option.defaultValue) op.disabled = true;
          });
        }
      }
    });
  });
  if (postFiles) {
    $.each(postFiles, function (key, val) {
      if (key == "bom_file" && val.hasOwnProperty("id")) {
        context.otherFiles[0].status = 1;
        context.otherFiles[0].value = val.code;
        context.otherFiles[0].text = val.name;
        context.otherFiles[0].process = "100";
      }
      if (key == "bom_file1" && val.hasOwnProperty("id")) {
        context.otherFiles[1].status = 1;
        context.otherFiles[1].value = val.code;
        context.otherFiles[1].text = val.name;
        context.otherFiles[1].process = "100";
      }
      if (key == "bom_file2" && val.hasOwnProperty("id")) {
        context.otherFiles.push({
          title: "PCB File",
          name: "bom_file2",
          value: val.code,
          text: val.name,
          status: 1,
          process: 100,
          require: false,
        });
      }
      if (key == "bom_file3" && val.hasOwnProperty("id")) {
        context.otherFiles.push({
          title: "PCB File",
          name: "bom_file3",
          value: val.code,
          text: val.name,
          status: 1,
          process: 100,
          require: false,
        });
      }
    });
  }

  context.quantity = postData.quantity.map(function (index, elem) {
    return { value: index };
  });
  context.partNumber = postData.bom_name;
  context.email = postData.email || UserStatus.email;
  context.note = postData.notes;

  context.username = postData.username;
  context.phone = postData.phone;
  context.company = postData.company;
  context.country = postData.country || UserStatus.country;
  context.country_state = postData.country_state || UserStatus.state;

  context.ct = postData.custom_testing;
  context.as = postData.assembly_side;
  context.ic = postData.ic_programming;
  context.deliveryMethod = postData.delivery_method;
  context.width = postData.product_options["PCB_BOARD_SIZE_W"].value;
  context.length = postData.product_options["PCB_BOARD_SIZE_H"].value;
}

function reorderUnitNotSame() {
  // DigitQuote.$submitBtn.addClass('disabled');
  var html =
    "Your current default units " +
    UserStatus.unit +
    ',Cannot calculate the price accurately,Please modify the default unit after the Requote,to <a target="_blank" href="/profile/modify.html?type=1"><b>modify</b></a>.';
  $(".modal-mask").addClass("err active").find(".text").html(html);
}

/* ConnectionRelation*/

function standardRelationship(context) {
  let limitValue1;
  let limitValue2;
  let soldermaskisNone = function () {
    if (context.pcbOptions["PCB_SOLDERMASK"].defaultText == "None") {
      context.changeOptionStatus("PCB_SOLDERMASK_COLOR", {
        status: "disabled",
        value: [0, 1, 2, 3, 4, 5],
      });
    }
  };
  // "1、当Copper Weight >=3oz 时，只有TG170和TG180可用，当Copper Weight <3oz 时,Material Details都可用"
  //  copper weight大于等于3oz时，lead time加急交期选项不显示
  // 3.Type of stacked/staggered microvias 为1或者2、Material Details 只能选择TG180--12月15日新增"
  if (context.pcbOptions["PCB_COPPER_WEIGHT"].defaultText >= 3) {
    if (context.pcbOptions["PCB_THICKNESS"].defaultValue == 1) {
      context.changeOptionStatus("PCB_MAT_DETAIL", {
        status: "disabled",
        value: [0, 1, 2, 4, 5],
      });
    } else {
      context.changeOptionStatus("PCB_MAT_DETAIL", {
        status: "disabled",
        value: [0, 1, 4, 5],
      });
    }
  } else {
    context.changeOptionStatus("PCB_MAT_DETAIL", { status: "disabled" });
  }

  // 1、当选择panel时，Different Design in Panel、Route Process、X-out Allowance in Panel 才可用。
  if (context.pcbOptions["PCB_BOARD_TYPE"].defaultValue == 1) {
    context.changeOptionStatus("PCB_PANEL", { status: "element_hidden" });
    context.changeOptionStatus("PCB_PANEL_ROUTING", {
      status: "element_hidden",
    });
    context.changeOptionStatus("PCB_PANEL_X_OUT", { status: "element_hidden" });
  } else {
    context.changeOptionStatus("PCB_PANEL", { status: "element_show" });
    context.changeOptionStatus("PCB_PANEL_ROUTING", { status: "element_show" });
    context.changeOptionStatus("PCB_PANEL_X_OUT", { status: "element_show" });
  }

  // "1、当“Material Details”结果为FR4-High Tg 170C时，该规格选项“2.5mm”和“3.2mm”不可用
  if (context.pcbOptions["PCB_MAT_DETAIL"].defaultText == "FR4-High Tg 170C") {
    context.changeOptionStatus("PCB_THICKNESS", {
      status: "disabled",
      valueMM: [2.5, 3.2],
      valueINCH: [0.098, 0.126],
    });
  } else {
    context.changeOptionStatus("PCB_THICKNESS", { status: "disabled" });
  }

  // 1. 当Thickness结果为0.5mm，0.6mm时，HASL和Lead Free HASL - RoHS”不可用；
  // 2. 当Copper Weight (Finished)结果>4oz时，只有三个选项可以用：“HASL”，“Lead Free HASL - RoHS ”和“ENIG - RoHS”
  // 3、当尺寸长和宽都>=500mm时，surface finish选项HASL -Hot Air Solder Leveling和Lead Free HASL - RoHS不可用；
  if (
    context.getOptionText("PCB_THICKNESS", {
      status: "eq",
      valueMM: [0.5, 0.6],
      valueINCH: [0.02, 0.024],
    })
  ) {
    context.changeOptionStatus("PCB_SURFACE_FINISH", {
      status: "disabled",
      value: [0, 1],
    });
  } else if (context.pcbOptions["PCB_COPPER_WEIGHT"].defaultValue >= 4) {
    context.changeOptionStatus("PCB_SURFACE_FINISH", {
      status: "disabled",
      value: [3, 4, 5, 6],
    });
  } else if (
    unitFormat(context.width) >= 500 &&
    unitFormat(context.length) >= 500
  ) {
    context.changeOptionStatus("PCB_SURFACE_FINISH", {
      status: "disabled",
      value: [0, 1],
    });
  } else {
    context.changeOptionStatus("PCB_SURFACE_FINISH", { status: "disabled" });
  }

  // 当Material Details结果为Halogen-free和Halogen-free&High TG时，这4个选项不显示 && layer >= 4;
  if (context.pcbOptions["PCB_MATERIAL_LAYERS"].defaultValue >= 4) {
    if (context.pcbOptions["PCB_MAT_DETAIL"].defaultValue > 4) {
      context.changeOptionStatus("PCB_COPPER_WEIGHT", {
        status: "disabled",
        value: [4, 5, 6, 7],
      });
      context.changeOptionStatus("PCB_COPPER_WEIGHT_INNER", {
        status: "disabled",
        value: [4, 5, 6, 7],
      });
    } else {
      context.changeOptionStatus("PCB_COPPER_WEIGHT", { status: "disabled" });
      context.changeOptionStatus("PCB_COPPER_WEIGHT_INNER", {
        status: "disabled",
      });
    }
  }

  // 1、当soldermask结果为None时，规格Soldermask color默认显示为None，且其他颜色选项都禁用
  // 2、当Soldermask 不为None时，Soldermask Color 选择None
  if (context.pcbOptions["PCB_SOLDERMASK"].defaultText == "None") {
    context.changeOptionStatus("PCB_SOLDERMASK_COLOR", {
      status: "disabled",
      value: [0, 1, 2, 3, 4, 5],
    });
  } else {
    context.changeOptionStatus("PCB_SOLDERMASK_COLOR", {
      status: "disabled",
      value: [6],
    });
  }
  // 1、当Soldermask Color结果为Green时，Matt Color (only add to Green or Black)只有选项None和Green Matt可以用；
  // 当Soldermask Color结果为Black时，Matt Color (only add to Green or Black)只有选项None和Black Matt可以用。
  // 当Soldermask Color结果为其它时，该规格不显示或不可选。
  if (context.pcbOptions["PCB_SOLDERMASK_COLOR"].defaultText == "Green") {
    context.changeOptionStatus("PCB_SOLDERMASK_MATT", {
      status: "disabled",
      value: [2],
    });
  } else if (
    context.pcbOptions["PCB_SOLDERMASK_COLOR"].defaultText == "Black"
  ) {
    context.changeOptionStatus("PCB_SOLDERMASK_MATT", {
      status: "disabled",
      value: [1],
    });
  } else {
    context.changeOptionStatus("PCB_SOLDERMASK_MATT", {
      status: "disabled",
      value: [1, 2],
    });
  }

  // 当silkscreen结果为None时，该规格的默认选项显示为None
  // Soldermask Color 为Black时、Silkscreen Legend Color 不能选择Red"
  // 要求soldermask color和silkscreen color结果不能为一样。
  if (context.pcbOptions["PCB_SILKSCREEN_LEGEND"].defaultText == "None") {
    context.changeOptionStatus("PCB_SILKSCREEN_LEGEND_COLOR", {
      status: "disabled",
      value: [0, 1, 2, 3],
    });
  } else if (
    context.pcbOptions["PCB_SOLDERMASK_COLOR"].defaultText == "Black"
  ) {
    context.changeOptionStatus("PCB_SILKSCREEN_LEGEND_COLOR", {
      status: "disabled",
      value: [1, 3],
    });
  } else if (context.pcbOptions["PCB_SOLDERMASK_COLOR"].defaultText == "Red") {
    context.changeOptionStatus("PCB_SILKSCREEN_LEGEND_COLOR", {
      status: "disabled",
      value: [3],
    });
  } else if (
    context.pcbOptions["PCB_SOLDERMASK_COLOR"].defaultText == "Yellow"
  ) {
    context.changeOptionStatus("PCB_SILKSCREEN_LEGEND_COLOR", {
      status: "disabled",
      value: [2],
    });
  } else if (
    context.pcbOptions["PCB_SOLDERMASK_COLOR"].defaultText == "White"
  ) {
    context.changeOptionStatus("PCB_SILKSCREEN_LEGEND_COLOR", {
      status: "disabled",
      value: [0],
    });
  } else {
    context.changeOptionStatus("PCB_SILKSCREEN_LEGEND_COLOR", {
      status: "disabled",
    });
  }

  if (
    context.pcbOptions["PCB_SILKSCREEN_LEGEND_COLOR"].defaultText == "Black"
  ) {
    context.changeOptionStatus("PCB_SOLDERMASK_COLOR", {
      status: "disabled",
      value: [3, 6],
    });
    soldermaskisNone();
  } else if (
    context.pcbOptions["PCB_SILKSCREEN_LEGEND_COLOR"].defaultText == "Red"
  ) {
    context.changeOptionStatus("PCB_SOLDERMASK_COLOR", {
      status: "disabled",
      value: [2, 3, 6],
    });
    soldermaskisNone();
  } else if (
    context.pcbOptions["PCB_SILKSCREEN_LEGEND_COLOR"].defaultText == "Yellow"
  ) {
    context.changeOptionStatus("PCB_SOLDERMASK_COLOR", {
      status: "disabled",
      value: [4, 6],
    });
    soldermaskisNone();
  } else if (
    context.pcbOptions["PCB_SILKSCREEN_LEGEND_COLOR"].defaultText == "White"
  ) {
    context.changeOptionStatus("PCB_SOLDERMASK_COLOR", {
      status: "disabled",
      value: [5, 6],
    });
    soldermaskisNone();
  }

  // 1. 当layer≥4时，显示该规格，但当Thickness(Finished Board)结果≥4.0mm，或Copper Weight (Finished)结果≥3oz时，该规格不显示；
  // 2.Type of Stacked/staggered Microvias为1或者2，Buried/Blind Vias为No不可选
  limitValue1 = UserStatus && UserStatus.unit == "inch" ? 0.157 : 4;
  limitValue2 = UserStatus && UserStatus.unit == "inch" ? 3 : 105;

  if (context.pcbOptions["PCB_MATERIAL_LAYERS"].defaultValue >= 4) {
    if (
      context.pcbOptions["PCB_THICKNESS"].defaultText >= limitValue1 ||
      context.pcbOptions["PCB_COPPER_WEIGHT"].defaultText >= limitValue2
    ) {
      context.changeOptionStatus("PCB_INNTERCONNECTED_LAYER", {
        status: "element_hidden",
      });
    } else {
      context.changeOptionStatus("PCB_INNTERCONNECTED_LAYER", {
        status: "element_show",
      });
    }
  }

  if (context.pcbOptions["PCB_MATERIAL_LAYERS"].defaultValue >= 4) {
    context.changeOptionStatus("PCB_BURIED_BLIND", { status: "element_show" });
  } else {
    context.changeOptionStatus("PCB_BURIED_BLIND", {
      status: "element_hidden",
    });
  }

  // 1.当Buried/Blind Vias结果为Yes时，显示下面一项Times of Buried/Blind Via。
  // 2.当Buried/Blind Vias为Yes，Type of Stacked/staggered Microvias为No，不可选
  // if(context.pcbOptions['PCB_MATERIAL_LAYERS'].defaultValue >= 4) {
  //     if(context.pcbOptions['PCB_THICKNESS'].defaultText == 'Yes') {
  //         context.changeOptionStatus('PCB_BURIED_BLIND_TIMES', {status: 'element_show'})
  //         context.changeOptionStatus('PCB_BURIED_BLIND', {status: 'disabled', value: [1, 2]})
  //     }else {
  //         context.changeOptionStatus('PCB_BURIED_BLIND_TIMES', {status: 'element_hidden'})
  //     }
  // }

  // 当UL Marking规格选项为“No”时，该规格选项中“Yes-add near to UL marking”不可用
  // if(context.pcbOptions['PCB_UL'].defaultText == 'No') {
  //     context.changeOptionStatus('PCB_DATE', {status: 'disabled', value: [1]})
  // }else {
  //     context.changeOptionStatus('PCB_DATE', {status: 'disabled'})
  // }

  // 当Surface Finish结果为ENIG -Electroless Nickle/Immersion Gold - RoHS时，该规格为可选；
  // 当Surface Finish结果为其它结果时，该规格显示为None且不可选
  // if(context.pcbOptions['PCB_SURFACE_FINISH'].defaultValue == 3 || context.pcbOptions['PCB_SURFACE_FINISH'].defaultValue == 4) {
  //     context.changeOptionStatus('PCB_DATE', {status: 'disabled'})
  // }else {
  //     context.changeOptionStatus('PCB_DATE', {status: 'disabled', value: [1, 2]})
  // }

  // 当结果为Yes时，显示下面2项规格Number of Gold Fingers和Chamfer of Gold Fingers
  if (context.pcbOptions["PCB_GOLDFINGERS_OPTION"].defaultText == "Yes") {
    context.changeOptionStatus("PCB_GOLD_FINGERS", { status: "element_show" });
    context.changeOptionStatus("PCB_GOLD_FINGERS_CHAMBER", {
      status: "element_show",
    });
  } else {
    context.changeOptionStatus("PCB_GOLD_FINGERS", {
      status: "element_hidden",
    });
    context.changeOptionStatus("PCB_GOLD_FINGERS_CHAMBER", {
      status: "element_hidden",
    });
  }

  // 当结果为Yes时，显示下面一项Times of Buried/Blind Via。且当Min. Tracing/Spacing结果为0.07mm，0.06mm时不显示
  limitValue1 = UserStatus && UserStatus.unit == "inch" ? 0.157 : 0.06;
  limitValue2 = UserStatus && UserStatus.unit == "inch" ? 0.157 : 0.07;
  let tracingValue =
    context.pcbOptions["PCB_MIN_TRACING_SPACING"].defaultText == limitValue1 ||
    context.pcbOptions["PCB_MIN_TRACING_SPACING"].defaultText == limitValue2;

  if (context.pcbOptions["PCB_MATERIAL_LAYERS"].defaultValue >= 4) {
    if (
      context.pcbOptions["PCB_BURIED_BLIND"].defaultText == "Yes" &&
      !tracingValue
    ) {
      context.changeOptionStatus("PCB_BURIED_BLIND_TIMES", {
        status: "element_show",
      });
    } else {
      context.changeOptionStatus("PCB_BURIED_BLIND_TIMES", {
        status: "element_hidden",
      });
    }
  }
}

function unitFormat(val) {
  var unit = UserStatus ? UserStatus.unit : "mm";
  if (unit == "inch") return parseFloat((val * 25.4).toFixed(2));
  return parseFloat(val);
}

function check_file(obj, maxSize) {
  var file_limits = ["zip", "rar", "xls", "csv", "xlsx", "pdf", "sch"];
  var ext = obj.value.substr(obj.value.lastIndexOf(".") + 1).toLowerCase();
  var accept = true;
  $.each(file_limits, function (i, el) {
    if (el == ext) {
      accept = false;
    }
  });
  if (accept) {
    $(obj)
      .parents(".quote-upload-file")
      .addClass("error-option")
      .find(".texts")
      .text("Incorrect format");
    $(obj).parents(".quote-upload-file").find('input[type="file"]').val("");
    $(obj)
      .parents(".quote-upload-file")
      .find('input[type="file"]')
      .attr("title", "");
    $(obj).parents(".quote-upload-file").find('input[type="hidden"]').val("");
    return false;
  }
  const file = obj.files[0];
  if (file.size > maxSize) {
    $(obj)
      .parents(".quote-upload-file")
      .addClass("error-option")
      .find(".texts")
      .text("Incorrect size");
    $(obj).parents(".quote-upload-file").find('input[type="file"]').val("");
    $(obj)
      .parents(".quote-upload-file")
      .find('input[type="file"]')
      .attr("title", "");
    $(obj).parents(".quote-upload-file").find('input[type="hidden"]').val("");
    return false;
  }

  return true;
}
