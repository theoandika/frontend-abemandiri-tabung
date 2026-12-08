import { useEffect, useState } from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  FormControl,
  FormLabel,
  Input,
  Select,
  MenuItem,
  Typography,
  Grid,
  FormControlLabel,
  Autocomplete,
  TextField,
  RadioGroup,
  Radio,
  Collapse,
  Alert,
} from "@mui/material";
import ApiEndpoint from "@/api/api-endpoint"
import { cn } from "@/lib/utils";
import { DateTimePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs, { Dayjs } from "dayjs";
import { RadiobuttonSmallChecked, RadiobuttonSmallEmptyOutlined } from "@/icons/form/mui-radiobutton";
import axios from "@/api/axios";
// import { useDropzone } from "react-dropzone";

import NiFloppyDisk from "@/icons/nexture/ni-floppy-disk";
import NiChevronDownSmall from "@/icons/nexture/ni-chevron-down-small";
import NiCross from "@/icons/nexture/ni-cross";
import NiCalendar from "@/icons/nexture/ni-calendar";
import NiChevronLeftSmall from "@/icons/nexture/ni-chevron-left-small";
import NiChevronRightSmall from "@/icons/nexture/ni-chevron-right-small";
// import NiBinEmpty from "@/icons/nexture/ni-bin-empty";
import NiCrossSquare from "@/icons/nexture/ni-cross-square";
import { useNavigate, useParams } from "react-router-dom";
import { useUserContext } from "@/hooks/use-user";

export default function UbahTransaksiMember() {
  const { id } = useParams()
  const { checkPermission } = useUserContext()
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false)
  const [site, setSite] = useState("")
  const [siteOptions, setSiteOptions] = useState([])
  const [member, setMember] = useState<{ label: string; value: string } | null>(null)
  const [memberOptions, setMemberOptions] = useState<{ label: string; value: string }[]>([])
  const [date, setDate] = useState<Dayjs>(dayjs())
  const [transactionType, setTransactionType] = useState("")
  const [tubeStatus, setTubeStatus] = useState("")
  const [note, setNote] = useState("")
  const [errors, setErrors] = useState<Record<string, string[]>>()
  const [errorMessage, setErrorMessage] = useState<string>("")

  const getData = () => {
    setIsLoading(true)
    axios.get(ApiEndpoint.CREATE_MEMBER_TRANSACTION + "/" + id)
    .then(res => {
      setSite(res?.data?.data?.site?.id)
      setMember(res?.data?.data?.member ? { label: `${res?.data?.data?.member?.code} - ${res?.data?.data?.member?.name}`, value: res?.data?.data?.member?.id } : null)
      setDate(dayjs(res?.data?.data?.date))
      setTransactionType(res?.data?.data?.transaction_type)
      setTubeStatus(res?.data?.data?.tube_status)
      setNote(res?.data?.data?.note ?? "")
    })
    .catch(err => {
      let errData = err?.response?.data
      setErrorMessage(errData?.message)
    })
    .finally(() => setIsLoading(false))
  }

  const getSiteOptions = () => {
    setIsLoading(true)
    axios.get(ApiEndpoint.SITE_ALL)
    .then((res) => {
      setSiteOptions(res?.data?.data)
      if (res?.data?.data?.length === 1) {
        setSite(res?.data?.data[0]?.id)
      }
    })
    .finally(() => {
      setIsLoading(false)
    })
  }
  const getMemberOptions = () => {
    setMemberOptions([])
    setIsLoading(true)
    axios.get(ApiEndpoint.MEMBER_ALL)
    .then((res) => {
      const options = res.data.data.map((member: any) => ({
        label: `${member.code} - ${member.name}`,
        value: member.id,
      }));

      setMemberOptions(options);
    })
    .finally(() => {
      setIsLoading(false)
    })
  }

  const save = () => {
    setIsLoading(true)
    const data = new FormData();
    data.append('site', site);
    data.append('member', member?.value ?? "")
    data.append('date', date.format("YYYY-MM-DD HH:mm"))
    data.append('transaction_type', transactionType)
    data.append('tube_status', tubeStatus)
    data.append('note', note)

    axios.post(ApiEndpoint.CREATE_MEMBER_TRANSACTION + "/" + id, data)
    .then(() => {
      navigate('/transaksi-member')
    })
    .catch((err) => {
      let errData = err?.response?.data
      setErrors(errData?.errors);
      setErrorMessage(errData?.message);
    })
    .finally(() => {
      setIsLoading(false)
    })
  }

  useEffect(() => {
    if (!checkPermission([], ['update-transaction'])) {
      navigate('/404')
    } else {
      getSiteOptions()
      getMemberOptions()
      getData()
    }
  }, [])

  return (
    <Grid container spacing={5} className="w-full" size={12}>
      <Grid size={12} container spacing={2.5}>
        <Grid size={{ xs: 12, md: "grow" }}>
          <Typography variant="h1" component="h1" className="mb-0">
            Ubah Transaksi
          </Typography>
        </Grid>
      </Grid>

      <Grid size={12}>
        {errorMessage && (
          <Box>
            <Collapse in={true}>
              <Alert className="mb-2" color="error" icon={<NiCrossSquare />} >
                {errorMessage}
              </Alert>
            </Collapse>
          </Box>
        )}
        <Box>
          <Card>
            <CardContent>
              <Grid container columnSpacing={4}>
                <Grid size={{ xs: 12, md: 6 }}>
                  <FormControl variant="standard" fullWidth className="outlined">
                    <FormLabel component="label">Tanggal *</FormLabel>
                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                      <DateTimePicker
                        disabled={isLoading}
                        value={date}
                        ampm={false}
                        format="DD/MM/YYYY H:mm"
                        className="mb-0"
                        onChange={(value) => value !== null && setDate(value)}
                        slots={{
                          openPickerIcon: (props) => {
                            return <NiCalendar {...props} className={cn(props.className, "text-text-secondary")} />;
                          },
                          switchViewIcon: (props) => {
                            return <NiChevronDownSmall {...props} className={cn(props.className, "text-text-secondary")} />;
                          },
                          leftArrowIcon: (props) => {
                            return <NiChevronLeftSmall {...props} className={cn(props.className, "text-text-secondary")} />;
                          },
                          rightArrowIcon: (props) => {
                            return <NiChevronRightSmall {...props} className={cn(props.className, "text-text-secondary")} />;
                          },
                          clearIcon: (props) => {
                            return <NiCross {...props} className={cn(props.className, "text-text-secondary")} />;
                          },
                        }}
                        slotProps={{
                          textField: { size: "small", variant: "standard" },
                          desktopPaper: { className: "outlined" },
                        }}
                      />
                    </LocalizationProvider>
                    {errors != undefined && errors['date'] && <FormLabel component="label" className="text-error! mt-0.25 text-sm!">{errors['date'][0]}</FormLabel>}
                  </FormControl>
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <FormControl fullWidth size="small" variant="standard" className="outlined">
                    <FormLabel component="label">Cabang *</FormLabel>
                    <Select
                      value={site}
                      label="Cabang"
                      onChange={(e: any) => setSite(e.target.value)}
                      IconComponent={NiChevronDownSmall}
                      MenuProps={{ className: "outlined" }}
                      disabled={isLoading}
                    >
                      {siteOptions.map((item: any, idx: any) => (
                        <MenuItem key={idx} value={item?.id}>{item?.name}</MenuItem>
                      ))}
                    </Select>
                    {errors != undefined && errors['site'] && <FormLabel component="label" className="text-error! mt-0.25 text-sm!">{errors['site'][0]}</FormLabel>}
                  </FormControl>
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <FormControl fullWidth>
                    <FormLabel component="label">Member</FormLabel>
                    <Autocomplete
                      size="small"
                      popupIcon={<NiChevronDownSmall />}
                      clearIcon={<NiCross />}
                      value={member}
                      options={memberOptions}
                      filterOptions={(options, state) => {
                        if (state.inputValue.length > 2) {
                          return options.filter((item) =>
                            String(item.label).toLowerCase().includes(state.inputValue.toLowerCase())
                          );
                        }
                        if (member) {
                          return options.filter((item) => item.value === member.value);
                        }
                        return [];
                      }}
                      getOptionKey={(option) => option.value}
                      onChange={(_, val) => setMember(val ?? null)}
                      renderInput={(params) => (
                        <TextField {...params} variant="standard" className="outlined" placeholder="Cari minimal 3 karakter" />
                      )}
                      slotProps={{
                        popper: { className: "outlined" },
                        chip: {
                          variant: "filled",
                          size: "small",
                        },
                      }}
                      disabled={isLoading}
                    />
                    {errors != undefined && errors['member'] && <FormLabel component="label" className="text-error! mt-0.25 text-sm!">{errors['member'][0]}</FormLabel>}
                  </FormControl>
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <FormControl>
                    <FormLabel>Masuk/Keluar *</FormLabel>
                    <RadioGroup
                      name="controlled-radio-buttons-group"
                      value={transactionType}
                      onChange={(e) => setTransactionType((e.target as HTMLInputElement).value)}
                      className="mb-0 flex flex-row gap-4"
                    >
                      <FormControlLabel
                        value="in"
                        control={<Radio icon={<RadiobuttonSmallEmptyOutlined />} checkedIcon={<RadiobuttonSmallChecked />} />}
                        label="Masuk"
                        disabled={isLoading}
                      />
                      <FormControlLabel
                        value="out"
                        control={<Radio icon={<RadiobuttonSmallEmptyOutlined />} checkedIcon={<RadiobuttonSmallChecked />} />}
                        label="Keluar"
                        disabled={isLoading}
                      />
                      <FormControlLabel
                        value="return"
                        control={<Radio icon={<RadiobuttonSmallEmptyOutlined />} checkedIcon={<RadiobuttonSmallChecked />} />}
                        label="Retur"
                        disabled={isLoading}
                      />
                      <FormControlLabel
                        value="sell"
                        control={<Radio icon={<RadiobuttonSmallEmptyOutlined />} checkedIcon={<RadiobuttonSmallChecked />} />}
                        label="Jual"
                        disabled={isLoading}
                      />
                    </RadioGroup>
                    {errors != undefined && errors['transaction_type'] && <FormLabel component="label" className="text-error! mt-0.25 text-sm!">{errors['transaction_type'][0]}</FormLabel>}
                  </FormControl>
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <FormControl>
                    <FormLabel>Kondisi Tabung *</FormLabel>
                    <RadioGroup
                      name="controlled-radio-buttons-group"
                      value={tubeStatus}
                      onChange={(e) => setTubeStatus((e.target as HTMLInputElement).value)}
                      className="mb-0 flex flex-row gap-4"
                    >
                      <FormControlLabel
                        value="filled"
                        control={<Radio icon={<RadiobuttonSmallEmptyOutlined />} checkedIcon={<RadiobuttonSmallChecked />} />}
                        label="Isi"
                        disabled={isLoading}
                      />
                      <FormControlLabel
                        value="empty"
                        control={<Radio icon={<RadiobuttonSmallEmptyOutlined />} checkedIcon={<RadiobuttonSmallChecked />} />}
                        label="Kosong"
                        disabled={isLoading}
                      />
                      <FormControlLabel
                        value="broken"
                        control={<Radio icon={<RadiobuttonSmallEmptyOutlined />} checkedIcon={<RadiobuttonSmallChecked />} />}
                        label="Rusak"
                        disabled={isLoading}
                      />
                      <FormControlLabel
                        value="expired"
                        control={<Radio icon={<RadiobuttonSmallEmptyOutlined />} checkedIcon={<RadiobuttonSmallChecked />} />}
                        label="Afkir"
                        disabled={isLoading}
                      />
                      <FormControlLabel
                        value="display"
                        control={<Radio icon={<RadiobuttonSmallEmptyOutlined />} checkedIcon={<RadiobuttonSmallChecked />} />}
                        label="Display"
                        disabled={isLoading}
                      />
                    </RadioGroup>
                    {errors != undefined && errors['tube_status'] && <FormLabel component="label" className="text-error! mt-0.25 text-sm!">{errors['tube_status'][0]}</FormLabel>}
                  </FormControl>
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <FormControl className="outlined" variant="standard" size="small" fullWidth>
                    <FormLabel component="label">Catatan</FormLabel>
                    <Input value={note} placeholder="" onChange={(e: any) => setNote(e.target.value)} disabled={isLoading} />
                    {errors != undefined && errors['note'] && <FormLabel component="label" className="text-error! mt-0.25 text-sm!">{errors['note'][0]}</FormLabel>}
                  </FormControl>
                </Grid>
              </Grid>
              <Box className="w-full flex justify-end">
                <Button
                  size="large"
                  startIcon={<NiFloppyDisk />}
                  loading={isLoading}
                  loadingPosition="start"
                  variant="pastel"
                  color="primary"
                  onClick={() => save()}
                >Simpan</Button>
              </Box>
            </CardContent>
          </Card>
        </Box>
      </Grid>
    </Grid>
  );
}