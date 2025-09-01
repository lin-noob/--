



var Main = {
  delimiters: ['$[', ']$'],
  data(){
      return{
          history_point: 0,
          lists: [],
          page: {
              total_pages: 0,
              current_page: 0,
          },
          show_number:show_number,
          country:UserStatus.country || '',
          countryList:[],
          country_state:UserStatus.state || '',
          country_stateList:'',
          ctAdd : 0
      }
  },
  created(){
    $.get('/point/getUserPointDetail', data=>{
        this.lists = data.data.list
        this.page.total_pages = data.data.total_pages
        this.page.current_page = data.data.current_page
        this.history_point = data.data.history_point
    }, 'JSONP');
    this.getCountry();
  },
  methods: {
      changePage: function(n) {
          var that = this
          this.page.current_page = n
          $.get('/point/getUserPointDetail/p/' + n, function(data) {
              that.lists = data.data.list
              that.page.total_pages = data.data.total_pages
              that.page.current_page = data.data.current_page
              that.history_point = data.data.history_point
          }, 'JSONP');
      },
      getCountry(){
          for( var key in countries){
            let {country,country_code,data} = countries[key]
            this.countryList.push({country,country_code,data})
          }
          this.countryList.map((item,i)=>{
            if(item.country_code == this.country && item.data.length != 0){
              this.country_stateList = []
              for( var key in item.data){
                let v = item.data[key]
                this.country_stateList.push({key,v})
              }
              if(!this.country_state){
                  this.ctAdd++  
              }                         
            }
          })
      },
      countryCg(){
        this.ctAdd = 0
        this.country_state = ''
        this.country_stateList = []
        $('.country-load').removeClass('border-red')
        this.countryList.map((item,i)=>{
          if(item.country_code == this.country && item.data.length != 0){
            for( var key in item.data){
              let v = item.data[key]
              this.country_stateList.push({key,v})
            }
            this.ctAdd++
          }
        })
       
       if(!this.country_stateList.length){
        this.country_stateList = ''
       }
      },
      country_stateCg(){
        this.ctAdd = 0
        $('.country_state_load').removeClass('border-red')
      },
  }
}


var Ctor = Vue.extend(Main)
var vm = new Ctor().$mount('#member-box')

