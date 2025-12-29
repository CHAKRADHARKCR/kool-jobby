import {Component} from 'react'
import Cookies from 'js-cookie'
import Loader from 'react-loader-spinner'
import './index.css'
import Header from '../Header'

const apiStatusConstants = {
  success: 'SUCCESS',
  failure: 'FAILURE',
  inProgress: 'IN_PROGRESS',
}

class JobDetails extends Component {
  state = {
    jobDetails: {},
    similarJobs: [],
    apiStatus: apiStatusConstants.inProgress,
  }

  componentDidMount() {
    this.getJobDetails()
  }

  formatjobs = jd => ({
    logo: jd.company_logo_url,
    title: jd.title,
    rating: jd.rating,
    location: jd.location,
    empType: jd.employment_type,
    packag: jd.package_per_annum,
    description: jd.job_description,
    website: jd.company_website_url,
    lifeAtCompany: jd.life_at_company,
    skills: jd.skills,
  })

  formatsimilarjobs = jd => ({
    slogo: jd.company_logo_url,
    stitle: jd.title,
    slocation: jd.location,
    sempType: jd.employment_type,
    sdescription: jd.job_description,
  })

  getJobDetails = async () => {
    this.setState({apiStatus: apiStatusConstants.inProgress})
    const {match} = this.props
    const {id} = match.params
    const jwtToken = Cookies.get('jwt_token')
    const options = {
      method: 'GET',
      headers: {Authorization: `Bearer ${jwtToken}`},
    }
    const response = await fetch(`https://apis.ccbp.in/jobs/${id}`, options)
    const data = await response.json()

    if (response.ok) {
      this.setState({
        jobDetails: data.job_details.map(jd => this.formatjobs(jd)),
        similarJobs: data.similar_jobs.map(jd => this.formatsimilarjobs(jd)),
        apiStatus: apiStatusConstants.success,
      })
    } else {
      this.setState({apiStatus: apiStatusConstants.failure})
    }
  }

  renderLoader = () => (
    <div data-testid="loader" className="loader-container">
      <Loader type="ThreeDots" color="#4f46e5" height={50} width={50} />
    </div>
  )

  renderFailureView = () => (
    <div className="failure-view">
      <img
        src="https://assets.ccbp.in/frontend/react-js/failure-img.png"
        alt="failure view"
      />
      <h1>Oops! Something Went Wrong</h1>
      <p>We cannot seem to find the page you are looking for</p>
      <button type="button" onClick={this.getJobDetails}>
        Retry
      </button>
    </div>
  )

  renderJobDetails = () => {
    const {jobDetails, similarJobs} = this.state
    const {
      logo,
      title,
      rating,
      location,
      employmentType,
      packag,
      description,
      website,
      lifeAtCompany,
      skills,
    } = jobDetails

    const {
      slogo,
      stitle,
      slocation,
      semploymentType,
      sdescription,
    } = similarJobs

    return (
      <div className="bgc">
        <Header />
        <div className="job-details-container">
          <div className="job-header">
            <img
              src={logo}
              alt="job details company logo"
              className="job-logo"
            />
            <div>
              <h1 className="job-title">{title}</h1>
              <p className="job-rating">{rating}</p>
            </div>
          </div>

          <div className="job-meta">
            <p>{location}</p>
            <p>{employmentType}</p>
            <p>{packag}</p>
          </div>

          <hr />

          <div className="job-description-section">
            <h1>Description</h1>
            <a href={website} target="_blank" rel="noreferrer">
              Visit
            </a>
            <p>{description}</p>
          </div>

          <div className="skills-section">
            <h2>Skills</h2>
            <ul className="skills-list">
              {skills.map(skill => (
                <li key={skill.name} className="skill-item">
                  <img
                    src={skill.image_url}
                    alt={skill.name}
                    className="skill-icon"
                  />
                  <p>{skill.name}</p>
                </li>
              ))}
            </ul>
          </div>

          <div className="life-at-company-section">
            <h2>Life at Company</h2>
            <div className="life-content">
              <p>{lifeAtCompany.description}</p>
              <img
                src={lifeAtCompany.image_url}
                alt="life at company"
                className="life-image"
              />
            </div>
          </div>

          <div className="similar-jobs-section">
            <h2>Similar Jobs</h2>
            <ul className="similar-jobs-list">
              {similarJobs.map(job => (
                <li key={job.id} className="similar-job-card">
                  <img
                    src={slogo}
                    alt="similar job company logo"
                    className="similar-job-logo"
                  />
                  <h3>{stitle}</h3>
                  <p>{slocation}</p>
                  <p>{semploymentType}</p>
                  <p>{sdescription}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    )
  }

  renderSwitch = () => {
    const {apiStatus} = this.state
    switch (apiStatus) {
      case apiStatusConstants.inProgress:
        return this.renderLoader()
      case apiStatusConstants.success:
        return this.renderJobDetails()
      case apiStatusConstants.failure:
        return this.renderFailureView()
      default:
        return null
    }
  }

  render() {
    return <div className="job-details-page">{this.renderSwitch()}</div>
  }
}

export default JobDetails
